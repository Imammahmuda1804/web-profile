"use client";

import { useRef, useState } from "react";
import { FiChevronDown, FiDownload, FiFileText, FiPlus, FiTrash2, FiUpload } from "react-icons/fi";
import { uploadCv } from "@/lib/adminApi";
import { cvCategories, maxCvBytes, withCvCategories } from "@/lib/cv.mjs";
import { projectMapping, skillsByRole, studioSettings } from "@/lib/studioTour.mjs";
import { normalizeProjects } from "@/lib/projectModel.mjs";
import { rolePresentation } from "@/lib/roleProof.mjs";
import ImageUpload from "./ImageUpload";
import { siteUrl,studyUrl,professionalUrl,studioUrl } from "@/lib/portfolioRoutes.mjs";
import { roleHash } from "@/lib/studioEvidence.mjs";
import { Field } from "./EditorFields";
import { ApplicationFields } from "./ProfessionalFields";

function CopyRole({id,projects}){
  const [message,setMessage]=useState("");
  async function copy(path){
    const url=new URL(path,siteUrl).href;
    try{await navigator.clipboard.writeText(url);setMessage("Tautan disalin. "+url);}
    catch{setMessage(url);}
  }
  return <details className="cms-project-group"><summary>Tautan lamaran</summary>
    {["id","en"].map(lang=>{
      const paths=[["profil profesional",professionalUrl(lang,id)],["studio 3D",studioUrl(lang,id)],["bukti dan CV",studioUrl(lang,id)+"#"+roleHash(id)],
        ...projects.flatMap(p=>[["studi kasus · "+p.title,professionalUrl(lang,id,p)],["studio · "+p.title,studyUrl(p,lang,id)]])];
      return <section key={lang} className="cms-project-group-body">
        <strong>{lang==="id"?"Indonesia":"English"}</strong>
        {paths.map(([label,path])=><div className="flex gap-2 items-center" key={path}>
          <button className="admin-button" type="button" onClick={()=>copy(path)}>Salin {label}</button>
          <a href={path} target="_blank" rel="noreferrer" className="underline">Buka</a>
        </div>)}
      </section>;
    })}
    <small className="break-all" role="status">{message}</small>
  </details>;
}

export default function CvEditor({ portfolio, onChange, onBusy, initialId }) {
  const [selectedId, select] = useState(initialId ?? null);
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
  const projects = normalizeProjects(portfolio.projects, portfolio.featuredProjectSlugs, "id");
  const evidence=projects.map(project=>{
    const mapping=projectMapping(project,studio.assignments);
    if(!selected?.projectOrder)return {project,mapping};
    const roles=new Set(mapping.roles);
    if(selected.projectOrder.some(id=>String(id)===String(project.id)))roles.add(selected.id);
    else roles.delete(selected.id);
    return {project,mapping:{...mapping,roles:[...roles]}};
  });
  const summary = Object.hasOwn(skillsByRole, selected?.id) ? skillsByRole[selected.id] : undefined;

  const related=evidence.filter(e=>e.mapping.roles.includes(selected?.id)).map(({project})=>project);
  const preview=selected && rolePresentation(selected,related.filter(p=>!p.draft).map(project=>({key:project.slug,project,roles:[selected.id]})),
    portfolio.experiences.map(e=>({key:e.id,text:e.description,meta:e.subtitle})),portfolio.certifications,false);
  const ordered=selected?.projectOrder
    ? selected.projectOrder.map(id=>related.find(p=>String(p.id)===String(id))).filter(Boolean)
    : (preview?.examples || []).map(card=>card.project);
  for(const p of related)if(!ordered.includes(p))ordered.push(p);
  function reorder(i,delta){
    const next=ordered.map(p=>p.id);
    next.splice(i+delta,0,...next.splice(i,1));
    edit({projectOrder:next});
  }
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
  function setRows(next, settings = portfolio.studio, projects = portfolio.projects) {
    onChange({ ...portfolio, projects, profile: withCvCategories(profile, next), studio: settings });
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
    const id=String(selected.id);
    const cleaned=portfolio.projects.map(p=>({
      ...p,
      sections:p.sections?.map(s=>s.focus===id?{...s,focus:"",preferred:false}:s),
      blocks:p.blocks?.map(b=>b.roles?{...b,roles:b.roles.filter(role=>role!==id)}:b),
    }));
    setRows(next, { ...studio, assignments },cleaned);
    focus((next[index] || next.at(-1))?.id);
  }
  function linkProject(slug, mapping, checked) {
    const roles = checked ? [...mapping.roles, selected.id] : mapping.roles.filter(id => id !== selected.id);
    const assignments = { ...studio.assignments, [slug]: { ...mapping, roles,curated:true } };
    const project=projects.find(p=>p.slug===slug);
    const projectOrder=ordered.filter(p=>p!==project).map(p=>p.id);
    if(checked)projectOrder.push(project.id);
    const lead=!checked && selected.lead==="portofolio:"+project.id?"":selected.lead;
    setRows(rows.map(r=>r===selected?{...r,lead,projectOrder,targetBlock:lead===r.lead?r.targetBlock:undefined}:r), { ...studio, assignments });
  }
  async function replaceFile(event,english=false) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > maxCvBytes) return setError("Ukuran CV maksimal 4 MB.");
    setError("");
    setUploading(true);
    onBusy(true);
    try {
      const { path, fileName } = await uploadCv(file);
      const date=new Date().toISOString().slice(0,10);
      if(english)edit({path_en:path,bytes_en:file.size,revised_en:date});
      else edit({ path, fileName,bytes:file.size,revised:date,language:selected.language ?? "", available: selected.path ? selected.available : true });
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
        <label>Bahasa PDF utama<select value={selected.language ?? (selected.path?.startsWith("/cv/imam-mahmuda-")?"en":"")} onChange={e=>edit({language:e.target.value})}>
          <option value="">Belum ditentukan</option><option value="id">Indonesia</option><option value="en">English</option>
        </select></label>
        <label>PDF khusus halaman Inggris (opsional)<input type="file" accept="application/pdf,.pdf" onChange={event=>replaceFile(event,true)}/></label>
        {selected.path_en && <div className="flex flex-wrap gap-2"><a className="admin-button" href={selected.path_en} download>Unduh PDF EN</a>
          <button type="button" className="admin-button" onClick={()=>edit({path_en:"",bytes_en:undefined,revised_en:""})}>Lepas PDF EN</button></div>}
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
      {selected.available && selected.path && <CopyRole key={selected.id} id={selected.id} projects={related.filter(p=>!p.draft)}/>}
      <label>Bukti utama
        <select value={selected.lead || ""} onChange={e=>edit({lead:e.target.value,targetBlock:undefined})}>
          <option value="">Otomatis</option>
          {related.map(p=><option key={p.id} value={"portofolio:"+p.id}>Proyek · {p.title}{p.draft?" (draf)":""}</option>)}
          {portfolio.experiences.map(e=><option key={e.id} value={"experience:"+e.id}>Pengalaman · {e.title}</option>)}
          {portfolio.certifications.map(c=><option key={c.id} value={"certifications:"+c.id}>Sertifikat · {c.name}</option>)}
        </select>
      </label>
      <ApplicationFields row={selected} edit={edit} project={projects.find(p=>"portofolio:"+p.id===(selected.lead || preview?.lead))}/>
      <Field label="Kalimat pembuka" value={selected.opening} onChange={opening=>edit({opening})} multiline maxLength={180}/>
      <Field label="Kalimat pembuka (English)" value={selected.opening_en} onChange={opening_en=>edit({opening_en})} multiline maxLength={180}/>
      <Field label="Tautan lampiran bukti" hint="Opsional. Tautkan dokumen, diagram, atau repositori publik yang aman dibagikan."
        value={selected.proofUrl || ""} maxLength={2048} onChange={proofUrl=>edit({proofUrl})}/>
      <ImageUpload label="Gambar bukti posisi" value={selected.proofImage || ""} onChange={proofImage=>edit({proofImage})} onRemove={()=>edit({proofImage:""})} onBusy={onBusy}/>
      {selected.proofImage && <>
        <Field label="Keterangan bukti" value={selected.proofLabel} onChange={proofLabel=>edit({proofLabel})}/>
        <Field label="Keterangan bukti (English)" value={selected.proofLabel_en} onChange={proofLabel_en=>edit({proofLabel_en})}/>
      </>}
      <section className="cms-readiness"><strong>Pratinjau · {selected.label}</strong>
        <p>{preview.opening || "Belum ada bukti."}</p><p>{preview.fileInfo}</p>
        <p>{preview.examples.map(c=>c.project.title).join(" → ")}</p>
        {/^https?:\/\//i.test(preview.proofUrl) && <a target="_blank" rel="noreferrer" className="underline" href={preview.proofUrl}>Periksa lampiran</a>}
      </section>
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
          {ordered.length>1 && <><p>Urutan khusus posisi ini. Proyek yang dipilih sebagai bukti utama selalu tampil pertama.</p>
            {ordered.map((p,i)=><div key={p.slug} className="flex flex-wrap gap-2 items-center">
              <span>{i+1}. {p.title}</span>
              <button type="button" className="admin-button" disabled={!i} onClick={()=>reorder(i,-1)}>Naik</button>
              <button type="button" className="admin-button" disabled={i===ordered.length-1} onClick={()=>reorder(i,1)}>Turun</button>
            </div>)}</>}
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
