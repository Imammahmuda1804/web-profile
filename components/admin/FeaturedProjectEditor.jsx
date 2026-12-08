"use client";

import { useRef, useState } from "react";
import { FiArrowDown, FiArrowUp, FiExternalLink, FiPlus, FiX } from "react-icons/fi";
import { featuredProjects } from "@/lib/featuredProjects.mjs";

const titleFor = (project) => project.title?.trim() || "Proyek tanpa judul";

export default function FeaturedProjectEditor({ projects, slugs, onChange, onEditProject }) {
  const [choice, setChoice] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const picker = useRef(null);
  const ordered = featuredProjects(projects, slugs);
  const chosen = new Set(slugs);
  const available = projects.filter(({ slug }) => !chosen.has(slug));
  const selected = available.find(({ slug }) => slug === choice);

  function add() {
    if (!selected) return;
    onChange([...slugs, selected.slug]);
    setChoice("");
    setAnnouncement(`${titleFor(selected)} ditambahkan ke urutan ${ordered.length + 1}.`);
    requestAnimationFrame(() => picker.current?.focus());
  }

  function move(project, index, direction) {
    const destination = index + direction;
    if (destination < 0 || destination >= slugs.length) return;
    const next = [...slugs];
    [next[index], next[destination]] = [next[destination], next[index]];
    onChange(next);
    setAnnouncement(`${titleFor(project)} dipindah ke urutan ${destination + 1}.`);
  }

  function remove(project) {
    onChange(slugs.filter((slug) => slug !== project.slug));
    setAnnouncement(`${titleFor(project)} dilepas dari Proyek Pilihan.`);
    requestAnimationFrame(() => picker.current?.focus());
  }

  return <div className="cms-featured">
    <div className="cms-featured-tools">
      <div className="cms-field">
        <label htmlFor="cms-featured-project">Tambahkan dari daftar proyek</label>
        <div className="cms-picker-row">
          <select ref={picker} id="cms-featured-project" value={selected?.slug || ""}
            onChange={(event) => setChoice(event.target.value)} disabled={!available.length}>
            <option value="">{available.length ? "Pilih proyek" : projects.length ? "Semua proyek sudah dipilih" : "Belum ada proyek"}</option>
            {available.map((project) => <option key={project.slug} value={project.slug}>{titleFor(project)}</option>)}
          </select>
          <button type="button" className="admin-button admin-primary" disabled={!selected} onClick={add}>
            <FiPlus aria-hidden="true" />Tambahkan
          </button>
        </div>
      </div>
      <a className="cms-inline-link" href="/#portofolio" target="_blank" rel="noreferrer">Lihat bagian proyek di situs<FiExternalLink aria-hidden="true" /></a>
    </div>
    <section className="cms-featured-order" aria-labelledby="cms-featured-order-title">
      <div className="cms-list-head">
        <h2 id="cms-featured-order-title">Urutan di beranda</h2>
        <p>{ordered.length} proyek dipilih</p>
      </div>
      {ordered.length ? <ol className="cms-featured-list">
        {ordered.map((project, index) => {
          const title = titleFor(project);
          const display = project.featuredTitle?.trim() || title;
          return <li key={project.slug} data-project={project.slug} className="cms-featured-row">
            <span className="cms-row-position" aria-hidden="true">{index + 1}</span>
            <div className="cms-featured-name">
              <button type="button" onClick={() => onEditProject(project.slug)}>{display}</button>
              {title !== display && <span>{title}</span>}
            </div>
            <div className="cms-row-actions">
              <button type="button" className="cms-icon-button" aria-label={`Naikkan ${title}`} title="Pindah ke atas"
                aria-disabled={index === 0} onClick={() => move(project, index, -1)}><FiArrowUp aria-hidden="true" /></button>
              <button type="button" className="cms-icon-button" aria-label={`Turunkan ${title}`} title="Pindah ke bawah"
                aria-disabled={index === ordered.length - 1} onClick={() => move(project, index, 1)}><FiArrowDown aria-hidden="true" /></button>
              <button type="button" className="cms-icon-button" aria-label={`Lepas ${title} dari Proyek Pilihan`} title="Lepas dari pilihan"
                onClick={() => remove(project)}><FiX aria-hidden="true" /></button>
            </div>
          </li>;
        })}
      </ol> : <p className="cms-empty">Belum ada proyek pilihan. Saat daftar kosong dipublikasikan, beranda langsung menampilkan indeks proyek.</p>}
    </section>
    <p className="sr-only" role="status">{announcement}</p>
  </div>;
}
