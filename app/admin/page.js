"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiAward, FiBookmark, FiBox, FiBriefcase, FiChevronDown, FiCode, FiExternalLink, FiFolder, FiFileText, FiLogOut, FiSettings, FiUser } from "react-icons/fi";
import { loadAdminPortfolio, logoutAdmin, writeAdminPortfolio } from "@/lib/adminApi";
import { migrateProjectContent } from "@/lib/legacyProjects.mjs";
import { migrateExperiencePhotos } from "@/lib/studioCollection.mjs";
import { featuredProjects } from "@/lib/featuredProjects.mjs";
import { MediaLibrary } from "@/components/admin/ImageUpload";
import { studioSettings } from "@/lib/studioTour.mjs";
import LinkReport from "@/components/admin/LinkReport";
import PublicationReview from "@/components/admin/PublicationReview";
import CvEditor from "@/components/admin/CvEditor";
import { StudioReport } from "@/components/admin/StudioContent";
import ProfileEditor, { EducationEditor } from "@/components/admin/ProfileEditor";
import ProjectEditor from "@/components/admin/ProjectEditor";
import CollectionEditor from "@/components/admin/CollectionEditor";
import StudioEditor from "@/components/admin/StudioEditor";

const draftKey="studio-editor-draft-v1";
function clearDraft(){try{localStorage.removeItem(draftKey);}catch{}}
const sections = [
  { id: "profile", label: "Profil", Icon: FiUser },
  { id: "projects", label: "Proyek", Icon: FiFolder },
  { id: "experiences", label: "Pengalaman", Icon: FiBriefcase },
  { id: "skillCategories", label: "Keahlian", Icon: FiCode },
  { id: "achievements", label: "Pendidikan & prestasi", Icon: FiBookmark },
  { id: "certifications", label: "Sertifikasi", Icon: FiAward },
  { id: "cv", label: "CV", Icon: FiFileText, description: "CV aktif teratas menjadi pilihan utama. Publikasikan untuk mengganti PDF di situs." },
  { id: "studio", label: "Studio 3D", Icon: FiBox },
  { id: "settings", label: "Setelan", Icon: FiSettings },
];

export default function AdminPage() {
  const router = useRouter();
  const heading = useRef(null);
  const [editor, setEditor] = useState(null);
  const [saved, setSaved] = useState(null);
  const [target,setTarget]=useState(null);
  const [active, setActive] = useState("profile");
  const [pending, setPending] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const [recovery,setRecovery]=useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadAdminPortfolio().then((current) => {
      if (cancelled) return;
      try {
        const old=JSON.parse(localStorage.getItem(draftKey));
        if(old?.portfolio?.profile && Array.isArray(old.portfolio.projects))setRecovery(old);
      }catch{}
      setEditor(current);
      setSaved(current.portfolio);
    }).catch((error) => {
      if (!cancelled) setMessage({ error: error.message });
    });
    return () => { cancelled = true; };
  }, [loadAttempt]);

  const dirty = Boolean(editor && editor.portfolio !== saved);
  useEffect(() => {
    if (!dirty) return;
    function cacheDraft(){
      if(recovery)return;
      try {localStorage.setItem(draftKey,JSON.stringify({...editor,at:Date.now()}));}
      catch {setMessage({error:"Draf belum tersalin ke peramban. Unduh cadangan di Setelan."});}
    }
    const timer=setTimeout(cacheDraft,450);
    window.addEventListener("pagehide",cacheDraft);
    function warn(event) { event.preventDefault(); event.returnValue = ""; }
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload",warn);
      window.removeEventListener("pagehide",cacheDraft);
    };
  }, [dirty,editor,recovery]);

  const data = editor?.portfolio;
  const busy = Boolean(pending || uploading);
  const currentSection = sections.find(({ id }) => id === active);
  const status = pending === "save" ? "Mempublikasikan perubahan…"
    : pending === "reset" ? "Memulihkan konten…"
      : uploading ? "Memproses berkas…"
        : dirty ? "Perubahan belum dipublikasikan" : editor?.revision ? "Konten sudah tersimpan"
          : data ? "Menampilkan konten bawaan" : "Editor portofolio";

  function openSection(id,key=null) {
    setTarget(key);
    setActive(id);
    if (data) setMessage(null);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function update(key, value) {
    setEditor((current) => {
      const portfolio = { ...current.portfolio, [key]: value };
      if (key === "projects") {
        portfolio.featuredProjectSlugs = featuredProjects(value, portfolio.featuredProjectSlugs).map(({ slug }) => slug);
      }
      return { ...current, portfolio };
    });
  }

  function collection(kind) {
    return <CollectionEditor key={target} initialId={target} portfolio={data} kind={kind} rows={data[kind]}
      onChange={value => update(kind, value)} onBusy={setUploading} />;
  }

  function toggleFeatured(slug) {
    setEditor((current) => {
      const { featuredProjectSlugs } = current.portfolio;
      const next = featuredProjectSlugs.includes(slug) ? featuredProjectSlugs.filter((entry) => entry !== slug) : [...featuredProjectSlugs, slug];
      return { ...current, portfolio: { ...current.portfolio, featuredProjectSlugs: next } };
    });
  }

  function discard() {
    if (!dirty || busy || !window.confirm("Buang semua perubahan dalam draf ini?")) return;
    setEditor((current) => ({ ...current, portfolio: saved }));
    clearDraft();setRecovery(null);
    setMessage({ text: "Draf dibuang." });
  }

  async function save(reset = false) {
    if (!editor || busy || (!reset && !dirty)) return;
    if (reset && !window.confirm("Kembalikan konten yang dipublikasikan ke versi bawaan? Draf editor akan ikut diganti.")) return;
    if (!reset && data.profile.cvRoles?.some(row => !row.label?.trim())) {
      openSection("cv");
      setMessage({ error: "Isi nama kategori CV yang kosong atau hapus kategori tersebut dari draf." });
      return;
    }
    setPending(reset ? "reset" : "save");
    setMessage(null);
    try {
      const current = await writeAdminPortfolio(editor, reset ? "DELETE" : "PUT");
      setEditor(current);
      setSaved(current.portfolio);
      clearDraft();setRecovery(null);
      setMessage({ text: current.warning || (reset ? "Konten bawaan dipulihkan." : "Perubahan dipublikasikan.") });
      router.refresh();
    } catch (error) {
      setMessage({ error: error.message });
    } finally {
      setPending("");
    }
  }

  async function logout() {
    if (busy || (dirty && !window.confirm("Keluar dan buang perubahan draf?"))) return;
    setPending("logout");
    try {
      await logoutAdmin();
      clearDraft();
      router.replace("/admin/login");
    } catch (error) {
      setMessage({ error: error.message });
      setPending("");
    }
  }

  return <div className="cms-shell">
    <header className="cms-topbar">
      <div className="cms-wrap cms-topbar-inner">
        <div className="cms-brand"><span aria-hidden="true">IM</span><strong>Editor portofolio</strong></div>
        <div className="cms-top-actions">
          <Link className="admin-button" href="/" target="_blank" rel="noreferrer">Lihat situs<FiExternalLink aria-hidden="true" /></Link>
          <button className="admin-button" type="button" disabled={busy} onClick={logout}>Keluar<FiLogOut aria-hidden="true" /></button>
        </div>
      </div>
    </header>
    <div className="cms-wrap cms-workspace">
      <aside className="cms-sidebar" aria-label="Navigasi editor">
        <nav aria-label="Bagian editor" className="cms-nav">
          {sections.map(({ id, label, Icon }) => <button className="cms-nav-item" key={id} type="button"
            disabled={busy} aria-current={active === id ? "page" : undefined} onClick={() => openSection(id)}>
            <Icon aria-hidden="true" />{label}
          </button>)}
        </nav>
        <label className="cms-mobile-nav" htmlFor="cms-section-picker">
          <span>Bagian editor</span>
          <span className="cms-mobile-select"><select id="cms-section-picker" disabled={busy} value={active} onChange={(event) => openSection(event.target.value)}>
            {sections.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select><FiChevronDown aria-hidden="true" /></span>
        </label>
      </aside>
      <main className="cms-main">
        <div className="cms-publish-bar">
          <p className="cms-save-state" data-dirty={dirty} aria-live="polite">{status}</p>
          <div className="cms-publish-actions">
            {dirty && <button type="button" className="admin-button" disabled={busy} onClick={discard}>Buang draf</button>}
            <button type="button" className="admin-button admin-primary" disabled={!dirty || busy || !!recovery}
              onClick={() => save()}>{pending === "save" ? "Mempublikasikan…" : "Publikasikan perubahan"}</button>
          </div>
        </div>
        {data && saved && <PublicationReview {...{data,saved,busy,sections}} jump={openSection}/>}
        <header className="cms-section-header">
          <h1 tabIndex={-1} ref={heading}>{currentSection.label}</h1>
          {currentSection.description && <p>{currentSection.description}</p>}
        </header>
        {message && <p role={message.error ? "alert" : "status"} className="cms-message" data-error={Boolean(message.error)}>{message.error || message.text}</p>}
        {!data && (message?.error ? <button type="button" className="admin-button" onClick={() => {
          setMessage(null);
          setLoadAttempt((attempt) => attempt + 1);
        }}>Coba muat lagi</button> : <p role="status" className="cms-empty">Memuat konten…</p>)}
        {data && recovery && <div className="draft-recovery">
          <p>Draf lokal dari {new Date(recovery.at).toLocaleString("id-ID")}. {recovery.revision!==editor.revision?"Publikasi sudah berubah. Periksa perbedaannya sebelum menyimpan.":""}</p>
          <div className="flex gap-2">
            <button className="admin-button" onClick={()=>{setEditor({...editor,portfolio:migrateProjectContent(migrateExperiencePhotos(recovery.portfolio))});setRecovery(null);}}>Pulihkan draf</button>
            <button className="admin-button" onClick={()=>{clearDraft();setRecovery(null);}}>Abaikan draf</button>
          </div>
        </div>}
        {data && <MediaLibrary portfolio={data}><fieldset disabled={busy || !!recovery} className="cms-editor">
          <legend className="sr-only">{currentSection.label}</legend>
          {active === "profile" && <>
            <ProfileEditor profile={data.profile} onChange={value=>update("profile",value)} onBusy={setUploading}
              settings={studioSettings(data.studio)} change={(key,value)=>update("studio",{...studioSettings(data.studio),[key]:value})} />
            <details className="cms-fold"><summary>Tautan sosial</summary>{collection("socialLinks")}</details>
          </>}
          {active === "projects" && <ProjectEditor key={target} initialSlug={target} projects={data.projects} featuredSlugs={data.featuredProjectSlugs}
            publishedProjects={saved.projects} onChange={value=>update("projects",value)} onToggleFeatured={toggleFeatured}
            onOrderFeatured={slugs=>update("featuredProjectSlugs",slugs)} onBusy={setUploading} />}
          {active === "cv" && <CvEditor key={target} initialId={target} portfolio={data} onChange={portfolio=>setEditor(current=>({...current,portfolio}))} onBusy={setUploading} />}
          {active === "achievements" && <div className="space-y-8">
            <EducationEditor rows={data.education} onChange={value=>update("education",value)} />
            {collection("achievements")}
          </div>}
          {active === "skillCategories" && <>
            {collection("skillCategories")}
            <details className="cms-fold"><summary>Logo teknologi</summary>{collection("techStack")}</details>
          </>}
          {["experiences","certifications"].includes(active) && collection(active)}
          {active === "studio" && <StudioEditor portfolio={data} onChange={value=>update("studio",value)} onBusy={setUploading} />}
          {active === "settings" && <>
            <StudioReport portfolio={data} revision={editor.revision} onBusy={setUploading} onRestore={portfolio=>{
              setEditor(current=>({...current,portfolio}));
              setMessage({text:"Versi lama dimuat sebagai draf. Tinjau konten sebelum memublikasikannya."});
            }}/>
            <LinkReport/>
            <section className="cms-settings" aria-labelledby="cms-backup-title">
                  <h2 id="cms-backup-title">Cadangan portofolio</h2>
                  <p>JSON mencakup teks, setelan, dan draf privat. Cadangan hanya menyimpan alamat gambar, musik, dan PDF. Simpan salinan berkas asli secara terpisah.</p>
                  <button type="button" className="admin-button" onClick={()=>{
                    const a=document.createElement("a");
                    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
                    a.download="studio-"+new Date().toISOString().slice(0,10)+".json";a.click();
                    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
                  }}>Unduh data JSON</button>
                  <label>Muat cadangan sebagai draf<input type="file" accept=".json" onChange={async e=>{
                    const file=e.target.files[0];e.target.value="";
                    if(!file)return;
                    try{
                      if(file.size>8*1024*1024)throw Error();
                      const {validatePortfolio}=await import("@/lib/portfolioSchema.mjs");
                      const result=validatePortfolio(JSON.parse(await file.text()));
                      if(!result.success)throw Error();
                      const {projects,experiences,certifications}=result.data;
                      if(confirm("Muat "+projects.length+" proyek (termasuk "+projects.filter(p=>p.draft).length+" draf), "+experiences.length+" pengalaman, dan "+certifications.length+" sertifikat? Isi ini menggantikan draf editor sampai Anda memublikasikannya."))
                        setEditor(current=>({...current,portfolio:result.data}));
                    }catch{setMessage({error:"Cadangan tidak sesuai format portofolio."});}
                  }}/></label>
                  <h2 id="cms-reset-title">Pulihkan konten bawaan</h2>
                  <p>Ini mengganti seluruh konten yang sedang terbit dan membuang perubahan draf.</p>
                  <button type="button" className="admin-button cms-danger" onClick={() => save(true)}>Reset ke bawaan</button>
            </section>
          </>}
        </fieldset></MediaLibrary>}
      </main>
    </div>
  </div>;
}
