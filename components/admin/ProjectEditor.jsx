"use client";

import { useId, useRef, useState } from "react";
import { FiChevronDown, FiExternalLink, FiPlus, FiSearch, FiStar, FiTrash2 } from "react-icons/fi";
import ImageUpload from "./ImageUpload";
import { Field, RecordFields } from "./EditorFields";

const categories = [["system-analysis", "Analisis sistem"], ["web-development", "Pengembangan web"], ["ui-ux", "UI/UX"]];
const Indonesian = [
  { name: "title", label: "Judul proyek" },
  { name: "featuredTitle", label: "Judul di Proyek Pilihan", hint: "Kosongkan untuk memakai judul proyek." },
  { name: "summary", label: "Ringkasan", multiline: true },
  { name: "description", label: "Deskripsi", multiline: true },
];
const English = [
  { name: "title_en", label: "Judul proyek (English)" },
  { name: "featuredTitle_en", label: "Judul di Proyek Pilihan (English)" },
  { name: "summary_en", label: "Ringkasan (English)", multiline: true },
  { name: "description_en", label: "Deskripsi (English)", multiline: true },
];
const links = [
  { name: "websiteUrl", label: "URL website", type: "url" },
  { name: "githubUrl", label: "URL GitHub", type: "url" },
  { name: "figmaUrl", label: "URL Figma", type: "url" },
];
const caseFields = [["context", "Masalah"], ["role", "Peran"], ["process", "Proses"], ["solution", "Solusi"], ["result", "Hasil"]];
const projectTitle = (project) => project.title?.trim() || "Proyek tanpa judul";

function ProjectGroup({ title, children }) {
  return <details className="cms-project-group">
    <summary>{title}<FiChevronDown aria-hidden="true" /></summary>
    <div className="cms-project-group-body">{children}</div>
  </details>;
}

function ProjectFields({ project, featured, published, update, toggle, remove, headingRef, onBusy }) {
  const images = project.images || [];
  const selected = project.categories?.length ? project.categories : [project.category].filter(Boolean);
  const study = project.caseStudy || {};
  return <article className="cms-project-fields" aria-labelledby="cms-edit-project-title">
    <div className="cms-project-fields-head">
      <h2 tabIndex={-1} ref={headingRef} id="cms-edit-project-title">{projectTitle(project)}</h2>
      {published ? <a className="cms-inline-link" href={`/projects/${project.slug}`} target="_blank" rel="noreferrer">Buka halaman publik<FiExternalLink aria-hidden="true" /></a>
        : <p className="cms-project-unpublished">Belum dipublikasikan</p>}
      <button type="button" className="admin-button cms-feature-toggle" aria-label="Tandai sebagai proyek pilihan" aria-pressed={featured} onClick={toggle}>
        <FiStar aria-hidden="true" />{featured ? "Proyek pilihan" : "Jadikan pilihan"}
      </button>
    </div>
    <div className="cms-project-form-grid"><RecordFields record={project} fields={Indonesian} onChange={update} /></div>
    <ProjectGroup title="Terjemahan bahasa Inggris">
      <div className="cms-project-form-grid"><RecordFields record={project} fields={English} onChange={update} /></div>
    </ProjectGroup>
    <ProjectGroup title="Kategori, teknologi, dan tautan">
      <fieldset className="cms-project-categories">
        <legend>Kategori</legend>
        {categories.map(([key, label]) => <label key={key}>
          <input type="checkbox" checked={selected.includes(key)} onChange={(event) => {
            const next = event.target.checked ? [...selected, key] : selected.filter((category) => category !== key);
            update({ ...project, categories: next, category: next[0] || "" });
          }} />{label}
        </label>)}
      </fieldset>
      <Field label="Teknologi, satu per baris" multiline
        value={(project.techBadges || project.techIcons || []).join("\n")}
        onChange={(value) => update({ ...project, techBadges: value.split("\n") })} />
      <div className="cms-project-form-grid"><RecordFields record={project} fields={links} onChange={update} /></div>
    </ProjectGroup>
    <ProjectGroup title="Studi kasus">
      <div className="cms-project-form-grid">
        {caseFields.flatMap(([key, label]) => [
          <Field key={key} label={label} multiline value={study[key]} onChange={(value) => update({ ...project, caseStudy: { ...study, [key]: value } })} />,
          <Field key={`${key}_en`} label={`${label} (English)`} multiline value={study[`${key}_en`]} onChange={(value) => update({ ...project, caseStudy: { ...study, [`${key}_en`]: value } })} />,
        ])}
      </div>
    </ProjectGroup>
    <ProjectGroup title={images.some(Boolean) ? `Gambar proyek (${images.filter(Boolean).length})` : "Gambar proyek"}>
      {images.map((image, index) => <ImageUpload key={index} label={`Gambar proyek ${index + 1}`} value={image} onBusy={onBusy}
        onChange={(value) => update({ ...project, images: images.map((src, position) => position === index ? value : src) })}
        onRemove={() => update({ ...project, images: images.filter((_, position) => position !== index) })} />)}
      <button type="button" className="admin-button" onClick={() => update({ ...project, images: [...images, ""] })}>
        <FiPlus aria-hidden="true" />Tambah gambar
      </button>
    </ProjectGroup>
    <button type="button" className="admin-button cms-danger" aria-label={`Hapus ${projectTitle(project)} dari draf`} onClick={remove}>
      <FiTrash2 aria-hidden="true" />Hapus dari draf
    </button>
  </article>;
}

export default function ProjectEditor({ projects, featuredSlugs, publishedProjects, initialProject, onChange, onToggleFeatured, onBusy }) {
  const searchId = useId();
  const heading = useRef(null);
  const searchInput = useRef(null);
  const [search, setSearch] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [active, setActive] = useState(initialProject || null);
  const chosen = new Set(featuredSlugs);
  const query = search.trim().toLocaleLowerCase("id");
  const visible = projects.filter((project) => (!featuredOnly || chosen.has(project.slug))
    && [project.title, project.title_en, project.featuredTitle, project.featuredTitle_en].some((title) => title?.toLocaleLowerCase("id").includes(query)));
  const selected = visible.find(({ slug }) => slug === active) || visible[0];

  function select(slug) {
    setActive(slug);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function create() {
    const id = crypto.randomUUID();
    const slug = `project-${id}`;
    const project = { id, slug, title: "", description: "", images: [], categories: [], techBadges: [] };
    onChange([project, ...projects]);
    setSearch("");
    setFeaturedOnly(false);
    select(slug);
  }

  function update(next) { onChange(projects.map((project) => project.slug === next.slug ? next : project)); }

  function remove() {
    onChange(projects.filter(({ slug }) => slug !== selected.slug));
    requestAnimationFrame(() => searchInput.current?.focus());
  }

  return <div className="cms-project-workbench">
    <section className="cms-project-directory" aria-labelledby="cms-directory-title">
      <div className="cms-list-head">
        <h2 id="cms-directory-title">Daftar proyek</h2>
        <button type="button" className="admin-button" onClick={create}><FiPlus aria-hidden="true" />Tambah proyek</button>
      </div>
      <label htmlFor={searchId} className="sr-only">Cari judul proyek</label>
      <div className="cms-search-field"><FiSearch aria-hidden="true" />
        <input id={searchId} ref={searchInput} type="search" placeholder="Cari judul proyek" value={search} onChange={(event) => setSearch(event.target.value)} />
      </div>
      <div className="cms-project-filters" role="group" aria-label="Filter daftar proyek">
        <button type="button" aria-pressed={!featuredOnly} onClick={() => setFeaturedOnly(false)}>Semua <span>{projects.length}</span></button>
        <button type="button" aria-pressed={featuredOnly} onClick={() => setFeaturedOnly(true)}>Pilihan <span>{featuredSlugs.length}</span></button>
      </div>
      {visible.length ? <ul className="cms-directory-list">
        {visible.map((project) => <li key={project.slug}>
          <button type="button" aria-pressed={project.slug === selected?.slug} onClick={() => select(project.slug)}>
            <span>{projectTitle(project)}</span>{chosen.has(project.slug) && <FiStar role="img" aria-label="Proyek pilihan" />}
          </button>
        </li>)}
      </ul> : <p className="cms-empty">{projects.length ? "Tidak ada proyek yang cocok dengan filter." : "Belum ada proyek. Tambahkan proyek pertama."}</p>}
    </section>
    {selected && <ProjectFields key={selected.slug} project={selected} featured={chosen.has(selected.slug)} onBusy={onBusy}
      published={publishedProjects.some(({ slug }) => slug === selected.slug)}
      headingRef={heading} update={update} remove={remove} toggle={() => {
        onToggleFeatured(selected.slug);
        if (featuredOnly && chosen.has(selected.slug)) requestAnimationFrame(() => searchInput.current?.focus());
      }} />}
  </div>;
}
