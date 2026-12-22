"use client";

import { useRef, useState } from "react";
import { FiChevronDown, FiDownload, FiFileText, FiPlus, FiTrash2, FiUpload } from "react-icons/fi";
import { uploadCv } from "@/lib/adminApi";
import { cvCategories, maxCvBytes, withCvCategories } from "@/lib/cv.mjs";
import { projectMapping, skillsByRole, studioSettings } from "@/lib/studioTour.mjs";
import { normalizeProjects } from "@/lib/projectModel.mjs";
import { withRanahPresentation } from "@/lib/ranahPresentation.mjs";
import { siteUrl } from "@/lib/portfolioRoutes.mjs";
import { roleHash } from "@/lib/studioEvidence.mjs";
import { Field } from "./EditorFields";

function CopyRole({id}){
  const [message,setMessage]=useState("");
  async function copy(en){
    const url=new URL((en?"/en":"/")+"#"+roleHash(id),siteUrl).href;
    try{await navigator.clipboard.writeText(url);setMessage("Tautan disalin. "+url);}
    catch{setMessage(url);}
  }
  return <div className="flex gap-2 flex-wrap">
    <button type="button" className="admin-button" onClick={()=>copy(false)}>Salin tautan ID</button>
    <button type="button" className="admin-button" onClick={()=>copy(true)}>Salin tautan EN</button>
    {message && <small className="break-all" role="status">{message}</small>}
  </div>;
}

export default function CvEditor({ portfolio, onChange, onBusy }) {
  const [selectedId, select] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const input = useRef(null);
  const form = useRef(null);
  const { profile } = portfolio;
  const rows = cvCategories(profile);
  const selected = rows.find(row => row.id === selectedId) || rows.find(row => !row.label?.trim()) || rows[0];
  const index = rows.indexOf(selected);
  const main = rows.find(row => row.available && row.path);
  const studio = studioSettings(portfolio.studio);
  const projects = normalizeProjects(withRanahPresentation(portfolio.projects), portfolio.featuredProjectSlugs, "id");
  const evidence = projects.map(project => ({ project, mapping: projectMapping(project, studio.assignments) }));
  const summary = Object.hasOwn(skillsByRole, selected?.id) ? skillsByRole[selected.id] : undefined;

  function status(row) {
    if (!row.path) return "Tanpa PDF";
    if (!row.available) return "Disembunyikan";
    return row === main ? "Utama" : "";
  }
  function focus(id) {
    select(id);
    setError("");
    requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
  }
  function setRows(next, settings = portfolio.studio) {
    onChange({ ...portfolio, profile: withCvCategories(profile, next), studio: settings });
  }
  function edit(patch) {
    setRows(rows.map(row => row === selected ? { ...row, ...patch } : row));
  }
  function add() {
    const row = { id: crypto.randomUUID(), label: "", available: false, path: "" };
    setRows([...rows, row]);
    focus(row.id);
  }
  function move(to) {
    const next = [...rows];
    next.splice(to, 0, ...next.splice(index, 1));
    select(selected.id);
    setRows(next);
  }
  function remove() {
    if (!window.confirm("Hapus kategori " + (selected.label || "baru") + " dari draf? Situs baru berubah saat dipublikasikan.")) return;
    const next = rows.filter(row => row !== selected);
    const assignments = Object.fromEntries(Object.entries(studio.assignments).map(([slug, item]) =>
      [slug, { ...item, roles: item.roles.filter(id => id !== selected.id) }]));
    setRows(next, { ...studio, assignments });
    focus((next[index] || next.at(-1))?.id);
  }
  function linkProject(slug, mapping, checked) {
    const roles = checked ? [...mapping.roles, selected.id] : mapping.roles.filter(id => id !== selected.id);
    const assignments = { ...studio.assignments, [slug]: { ...mapping, roles } };
    setRows(rows, { ...studio, assignments });
  }
  async function replaceFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > maxCvBytes) return setError("Ukuran CV maksimal 4 MB.");
    setError("");
    setUploading(true);
    onBusy(true);
    try {
      const { path, fileName } = await uploadCv(file);
      edit({ path, fileName, available: selected.path ? selected.available : true });
    } catch (cause) {
      setError(cause.message);
    } finally {
      setUploading(false);
      onBusy(false);
    }
  }

  return <div className="cms-project-workbench cms-cv">
    <section className="cms-project-directory" aria-label="Kategori CV">
      <div className="cms-list-head">
        <h2>Kategori</h2>
        <button type="button" className="admin-button" onClick={add}><FiPlus aria-hidden/>Tambah kategori</button>
      </div>
      {rows.length > 0 && <>
        <select className="cms-cv-picker" aria-label="Pilih kategori CV" value={index}
          onChange={event => { select(rows[event.target.value].id); setError(""); }}>
          {rows.map((row, i) => <option value={i} key={row.id}>
            {i+1}. {row.label || "Kategori baru"}{status(row) && " · " + status(row)}
          </option>)}
        </select>
        <ol className="cms-directory-list">
          {rows.map(row => <li key={row.id}>
            <button type="button" aria-pressed={selected === row} onClick={() => focus(row.id)}>
              <span>{row.label || "Kategori baru"}</span>
              <small>{status(row)}</small>
            </button>
          </li>)}
        </ol>
        <div className="flex flex-wrap gap-2">
          <button className="admin-button" type="button" disabled={!index} onClick={() => move(index - 1)}>Naik</button>
          <button className="admin-button" type="button" disabled={!rows[index + 1]} onClick={() => move(index + 1)}>Turun</button>
          {selected.available && selected !== main && <button className="admin-button" type="button" onClick={() => move(0)}>Jadikan utama</button>}
        </div>
      </>}
      {!main && <p className="text-sm text-muted">Belum ada PDF aktif. Menu unduh CV akan disembunyikan.</p>}
    </section>
    {selected && <section className="cms-project-fields" key={selected.id} ref={form} aria-label="Edit kategori CV">
      <Field label="Nama kategori" value={selected.label} hint={selected.label.trim() ? undefined : "Isi nama kategori sebelum memublikasikan."} onChange={label => edit({ label })} maxLength={250}/>
      <div className="cms-cv-file">
        <FiFileText aria-hidden/>
        <div>
          <strong>{selected.fileName || selected.path.split("/").pop() || "Pilih berkas CV"}</strong>
          <p>PDF hingga 4 MB, tanpa kata sandi.</p>
        </div>
        <input type="file" hidden ref={input} aria-label="Pilih berkas CV" accept="application/pdf,.pdf" onChange={replaceFile}/>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-button" onClick={() => input.current.click()}>
            <FiUpload aria-hidden/>{uploading ? "Mengunggah…" : selected.path ? "Ganti PDF" : "Unggah PDF"}
          </button>
          {selected.path && <a className="admin-button" href={selected.path} download><FiDownload aria-hidden/>Unduh PDF</a>}
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
      <label className="cms-cv-switch">
        <input type="checkbox" checked={!!selected.available} disabled={!selected.path} onChange={e=>edit({available:e.target.checked})}/>
        Tampilkan di situs
      </label>
      {selected.available && selected.path && <p className="break-all">
        Tautan lamaran setelah publikasi{" "}
        <a className="underline" href={"/#"+roleHash(selected.id)} target="_blank" rel="noreferrer">/#{roleHash(selected.id)}</a>
        {" · "}<a className="underline" href={"/en#"+roleHash(selected.id)} target="_blank" rel="noreferrer">English</a>
      </p>}
      {selected.available && selected.path && <CopyRole key={selected.id} id={selected.id}/>}
      <label>Fokus monitor studio
        <select value={selected.focus??(summary?selected.id:"")} onChange={e=>edit({focus:e.target.value})}>
          <option value="">Profil umum</option>
          {Object.keys(skillsByRole).map((key,i)=><option key={key} value={key}>{["Kode aplikasi","Diagram alur","Pengujian","Konfigurasi","Pemasaran digital"][i]}</option>)}
        </select>
      </label>
      <Field label="Teks monitor khusus" value={selected.screen} maxLength={80} onChange={screen=>edit({screen})}/>
      <Field label="Ringkasan" value={selected.summary ?? summary?.[0]} multiline maxLength={260}
        onChange={value => edit({ summary:value })}/>
      <details className="cms-project-group">
        <summary>Versi Inggris<FiChevronDown aria-hidden/></summary>
        <div className="cms-project-group-body">
          <Field label="Nama kategori (English)" value={selected.label_en} onChange={value=>edit({label_en:value})} maxLength={250}/>
          <Field label="Teks monitor (English)" value={selected.screen_en} maxLength={80} onChange={screen_en=>edit({screen_en})}/>
          <Field label="Ringkasan (English)" value={selected.summary_en ?? summary?.[1]} onChange={value=>edit({summary_en:value})} multiline maxLength={260}/>
        </div>
      </details>
      {evidence.length>0 && <details className="cms-project-group">
        <summary>Proyek terkait ({evidence.filter(entry => entry.mapping.roles.includes(selected.id)).length})<FiChevronDown aria-hidden/></summary>
        <div className="cms-project-group-body">
          {evidence.map(({project, mapping}) => <label key={project.slug} className="cms-cv-switch">
            <input type="checkbox" checked={mapping.roles.includes(selected.id)} onChange={e=>linkProject(project.slug, mapping, e.target.checked)}/>
            {project.title}
          </label>)}
        </div>
      </details>}
      <button type="button" className="admin-button cms-danger" onClick={remove}><FiTrash2 aria-hidden/>Hapus kategori</button>
    </section>}
  </div>;
}
