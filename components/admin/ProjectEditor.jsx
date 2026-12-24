"use client";

import dynamic from "next/dynamic";
import { useId, useRef, useState } from "react";
import { FiChevronDown, FiExternalLink, FiPlus, FiSearch, FiStar, FiTrash2 } from "react-icons/fi";
import { projectSlug } from "@/lib/portfolioRoutes.mjs";
import { missingFields } from "@/lib/publication.mjs";
import ProjectAttachments from "./ProjectAttachments";
import ProjectSections from "./ProjectSections";
import { ProcessTimeline, SystemDiagrams } from "./ProjectDesign";
import ProjectMediaFields from "./ProjectMediaFields";
import { Field, RecordFields } from "./EditorFields";
import { newProject, projectCategories, projectStatuses } from "@/lib/projectModel.mjs";

const ProjectPreview = dynamic(() => import("./ProjectPreview"), { ssr:false });

const Indonesian = [
  { name: "title", label: "Judul proyek" },
  { name: "role", label: "Peran singkat" },
  { name: "summary", label: "Ringkasan", multiline: true },
  { name: "description", label: "Deskripsi", multiline: true },
];
const English = [
  { name: "title_en", label: "Judul proyek (English)" },
  { name: "role_en", label: "Peran singkat (English)" },
  { name: "summary_en", label: "Ringkasan (English)", multiline: true },
  { name: "description_en", label: "Deskripsi (English)", multiline: true },
];
const links = [
  { name: "demo", label: "URL website", type: "url" },
  { name: "repo", label: "URL GitHub atau frontend", type: "url" },
  { name: "backend", label: "URL GitHub backend (opsional)", type: "url" },
  { name: "figma", label: "URL Figma", type: "url" },
];
const caseFields = [["context", "Masalah"], ["role", "Kontribusi dalam proyek"], ["process", "Proses"], ["solution", "Solusi"], ["testing", "Pengujian"], ["result", "Hasil"], ["lessons", "Tantangan dan pembelajaran"]];
const projectTitle = (project) => project.title?.trim() || "Proyek tanpa judul";

function ProjectGroup({ title, children }) {
  return <details className="cms-project-group">
    <summary>{title}<FiChevronDown aria-hidden="true" /></summary>
    <div className="cms-project-group-body">{children}</div>
  </details>;
}

function ProjectFields({ project, featured, published, update, toggle, remove, headingRef, onBusy }) {
  const selected = project.categories?.length ? project.categories : [project.category].filter(Boolean);
  const [preview,setPreview]=useState(false);
  const study = project.caseStudy || {};
  const missing=missingFields(project);
  return <article className="cms-project-fields" aria-labelledby="cms-edit-project-title">
    <div className="cms-project-fields-head">
      <h2 tabIndex={-1} ref={headingRef} id="cms-edit-project-title">{projectTitle(project)}</h2>
      <button type="button" className="admin-button" onClick={()=>setPreview(true)}>Pratinjau proyek</button>
      {preview && <ProjectPreview record={project} close={()=>setPreview(false)}/>}
      {published ? <a className="cms-inline-link" href={`/projects/${projectSlug(project)}`} target="_blank" rel="noreferrer">Buka halaman publik<FiExternalLink aria-hidden="true" /></a>
        : <p className="cms-project-unpublished">Belum dipublikasikan</p>}
      <button type="button" className="admin-button cms-feature-toggle" aria-label="Tandai sebagai proyek pilihan" aria-pressed={featured} onClick={toggle}>
        <FiStar aria-hidden="true" />{featured ? "Proyek pilihan" : "Jadikan pilihan"}
      </button>
    </div>
    {!published && project.slug.startsWith("project-") &&
      <Field label="Alamat publik proyek" hint="Pakai huruf kecil, angka, dan tanda hubung. Alamat dikunci setelah publikasi."
        maxLength={100} value={project.publicSlug || ""} onChange={value=>update({...project,publicSlug:value.toLowerCase().replace(/[^a-z0-9-]+/g,"-")})}/>}
    <details className="cms-project-group">
      <summary>Pengalihan alamat lama{project.aliases?.length?" · "+project.aliases.length:""}</summary>
      <p>Tujuan · /projects/{projectSlug(project)}. Berlaku juga untuk halaman Inggris.</p>
      <Field label="Alamat lama" hint="Tulis bagian setelah /projects/ dengan huruf kecil dan tanda hubung. Pisahkan dengan koma. Contoh: aplikasi-lama, aplikasi-2025"
        value={project.aliases?.join(",") || ""} maxLength={1211} onChange={value=>update({...project,aliases:value?value.toLowerCase().replace(/\s+/g,"").split(","):[]})}/>
    </details>
    <div className="cms-readiness">
      <label><input type="checkbox" checked={!!project.draft} onChange={e=>update({...project,draft:e.target.checked})}/> Simpan sebagai draf</label>
      {project.draft && <p>Setelah publikasi, proyek ini hanya ada di CMS. Hapus centang dan publikasikan untuk menampilkannya.</p>}
      <p>{missing.length?"Lengkapi "+missing.join(", ")+".":"Ringkasan, bukti, dan terjemahan tersedia."}</p>
    </div>
    <div className="cms-project-form-grid"><RecordFields record={project} fields={Indonesian} onChange={update} /></div>
    <ProjectGroup title="Terjemahan bahasa Inggris">
      <div className="cms-project-form-grid"><RecordFields record={project} fields={English} onChange={update} /></div>
    </ProjectGroup>
    <ProjectGroup title="Kategori, teknologi, dan tautan">
      <fieldset className="cms-project-categories">
        <legend>Kategori</legend>
        {Object.entries(projectCategories).map(([key, label]) => <label key={key}>
          <input type="checkbox" checked={selected.includes(key)} onChange={(event) => {
            const next = event.target.checked ? [...selected, key] : selected.filter((category) => category !== key);
            update({ ...project, categories: next, category: next.includes(project.category) ? project.category : next[0] || "" });
          }} />{label.id}
        </label>)}
      </fieldset>
      {selected.length > 1 && <label className="block space-y-1.5">Kategori utama untuk tampilan kartu
        <select className="admin-input w-full rounded-lg border border-border p-2" value={project.category || selected[0]} onChange={(event) => update({ ...project, category: event.target.value })}>
          {selected.map((key) => <option value={key} key={key}>{projectCategories[key]?.id || key}</option>)}
        </select>
      </label>}
      <div className="cms-project-form-grid">
        <RecordFields record={project} onChange={update} fields={[
          { name: "year", label: "Tahun", hint: "Empat digit, opsional." },
          { name: "duration", label: "Durasi" }, { name: "duration_en", label: "Durasi (English)" },
        ]} />
        <label className="block space-y-1.5">Status publik
          <select className="admin-input w-full rounded-lg border border-border p-2" value={project.status || ""} onChange={(event) => update({ ...project, status: event.target.value })}>
            <option value="">Belum diisi</option>
            {Object.entries(projectStatuses).map(([key, label]) => <option value={key} key={key}>{label.id}</option>)}
          </select>
        </label>
        <Field label="URL embed Figma" hint="Pakai alamat iframe embed.figma.com." value={project.links?.figmaEmbed}
          onChange={(figmaEmbed) => update({ ...project, links: { ...project.links, figmaEmbed } })} />
      </div>
      <Field label="Teknologi, satu per baris" multiline
        value={(project.tags || project.techBadges || project.techIcons || []).join("\n")}
        onChange={(value) => update({ ...project, tags: value.split("\n") })} />
      <div className="cms-project-form-grid"><RecordFields
        record={{ demo: project.websiteUrl, repo: project.githubUrl, figma: project.figmaUrl, ...project.links }} fields={links}
        onChange={(next) => update({ ...project, links: next })} /></div>
    </ProjectGroup>
    <ProjectMediaFields project={project} update={update} onBusy={onBusy} />
    <ProjectGroup title={"Lampiran proyek ("+(project.attachments?.length || 0)+")"}>
      <ProjectAttachments items={project.attachments} onBusy={onBusy} onChange={attachments=>update({...project,attachments})}/>
    </ProjectGroup>
    <ProjectGroup title="Studi kasus">
      <p>Jelaskan masalah pengguna, keputusan yang Anda ambil, dan cara memeriksa hasilnya. Untuk proyek tim, pisahkan hasil bersama dari tugas yang Anda kerjakan sendiri.</p>
      <div className="cms-project-form-grid">
        {caseFields.flatMap(([key, label]) => [
          <Field key={key} label={label} multiline value={study[key]} onChange={(value) => update({ ...project, caseStudy: { ...study, [key]: value } })} />,
          <Field key={`${key}_en`} label={`${label} (English)`} multiline value={study[`${key}_en`]} onChange={(value) => update({ ...project, caseStudy: { ...study, [`${key}_en`]: value } })} />,
        ])}
      </div>
    </ProjectGroup>
    <ProcessTimeline project={project} update={update}/>
    <SystemDiagrams diagrams={study.diagrams || []} onChange={diagrams=>update({...project,caseStudy:{...study,diagrams}})}/>
    <ProjectSections project={project} update={update} onBusy={onBusy} />
    <button type="button" className="admin-button cms-danger" aria-label={`Hapus ${projectTitle(project)} dari draf`} onClick={remove}>
      <FiTrash2 aria-hidden="true" />Hapus dari draf
    </button>
  </article>;
}

export default function ProjectEditor({ initialSlug, projects, featuredSlugs, publishedProjects, onOrderFeatured, onChange, onToggleFeatured, onBusy }) {
  const searchId = useId();
  const heading = useRef(null);
  const searchInput = useRef(null);
  const [search, setSearch] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [active, setActive] = useState(initialSlug ?? null);
  const chosen = new Set(featuredSlugs);
  const query = search.trim().toLocaleLowerCase("id");
  const directory = featuredOnly ? featuredSlugs.map(slug => projects.find(p => p.slug === slug)).filter(Boolean) : projects;
  const visible = directory.filter((project) => [project.title, project.title_en].some((title) => title?.toLocaleLowerCase("id").includes(query)));
  const selected = visible.find(({ slug }) => slug === active) || visible[0];

  function select(slug) {
    setActive(slug);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function create(copy) {
    const project = newProject(crypto.randomUUID(), copy?.slug ? copy : null);
    onChange([project, ...projects]);
    setSearch("");
    setFeaturedOnly(false);
    select(project.slug);
  }

  function reorder(from,to){
    if (featuredOnly) {
      const start = featuredSlugs.indexOf(from), end = featuredSlugs.indexOf(to);
      if (start < 0 || end < 0 || start === end) return;
      const next = [...featuredSlugs];
      next.splice(end, 0, ...next.splice(start, 1));
      onOrderFeatured(next);
      return;
    }
    const start=projects.findIndex(p=>p.slug===from),end=projects.findIndex(p=>p.slug===to);
    if(start<0 || end<0 || start===end)return;
    const list=projects.slice();
    list.splice(end,0,...list.splice(start,1));
    onChange(list);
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
      {featuredOnly && <p className="text-sm text-muted">Proyek pilihan tampil lebih dulu di laci dan proyektor. Geser untuk mengatur urutannya.</p>}
      {visible.length ? <ul className="cms-directory-list">
        {visible.map((project) => <li key={project.slug} draggable onDragStart={e=>e.dataTransfer.setData("text/plain",project.slug)}
          onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();reorder(e.dataTransfer.getData("text/plain"),project.slug);}}>
          <button type="button" aria-pressed={project.slug === selected?.slug} onClick={() => select(project.slug)}>
            <span>{projectTitle(project)}{project.draft && <small> · Draf</small>}</span>{chosen.has(project.slug) && <FiStar role="img" aria-label="Proyek pilihan" />}
          </button>
        </li>)}
      </ul> : <p className="cms-empty">{projects.length ? "Tidak ada proyek yang cocok dengan filter." : "Belum ada proyek. Tambahkan proyek pertama."}</p>}
      {selected && <div className="flex flex-wrap gap-2">
        <button type="button" className="admin-button" onClick={()=>create(selected)}>Duplikat</button>
        {[-1,1].map(step=><button key={step} className="admin-button" type="button" disabled={!visible[visible.indexOf(selected)+step]}
          onClick={()=>reorder(selected.slug,visible[visible.indexOf(selected)+step].slug)}>{step<0?"Naik":"Turun"}</button>)}
      </div>}
      {selected && !(selected.summary || selected.description) && <p>Tambahkan ringkasan agar isi kartu proyek lebih jelas.</p>}
      {selected && !selected.media?.some(m=>m.projector!==false && (m.type==="image"?m.src:m.poster)) && <p>Tanpa gambar, proyektor menampilkan judul proyek.</p>}
    </section>
    {selected && <ProjectFields key={selected.slug} project={selected} featured={chosen.has(selected.slug)} onBusy={onBusy}
      published={publishedProjects.some(({ slug,draft }) => !draft && slug === selected.slug)}
      headingRef={heading} update={update} remove={remove} toggle={() => {
        onToggleFeatured(selected.slug);
        if (featuredOnly && chosen.has(selected.slug)) requestAnimationFrame(() => searchInput.current?.focus());
      }} />}
  </div>;
}
