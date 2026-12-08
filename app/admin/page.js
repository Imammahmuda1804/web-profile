"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiAward, FiBookmark, FiBriefcase, FiChevronDown, FiCode, FiExternalLink, FiFolder, FiLink, FiLogOut, FiSettings, FiStar, FiUser } from "react-icons/fi";
import { loadAdminPortfolio, logoutAdmin, writeAdminPortfolio } from "@/lib/adminApi";
import { featuredProjects } from "@/lib/featuredProjects.mjs";
import ProfileEditor from "@/components/admin/ProfileEditor";
import ProjectEditor from "@/components/admin/ProjectEditor";
import FeaturedProjectEditor from "@/components/admin/FeaturedProjectEditor";
import CollectionEditor from "@/components/admin/CollectionEditor";

const sections = [
  { id: "profile", label: "Profil", Icon: FiUser, description: "Kelola biodata, foto, dan riwayat pendidikan." },
  { id: "projects", label: "Proyek", Icon: FiFolder, description: "Cari proyek, perbarui isinya, dan edit studi kasus." },
  { id: "featuredProjectSlugs", label: "Proyek Pilihan", Icon: FiStar, description: "Tentukan proyek yang tampil di beranda dan urutannya." },
  { id: "experiences", label: "Pengalaman", Icon: FiBriefcase },
  { id: "certifications", label: "Sertifikasi", Icon: FiAward },
  { id: "achievements", label: "Prestasi", Icon: FiBookmark },
  { id: "skillCategories", label: "Keahlian", Icon: FiCode },
  { id: "techStack", label: "Logo teknologi", Icon: FiCode },
  { id: "socialLinks", label: "Tautan sosial", Icon: FiLink },
  { id: "settings", label: "Setelan", Icon: FiSettings },
];

export default function AdminPage() {
  const router = useRouter();
  const heading = useRef(null);
  const [editor, setEditor] = useState(null);
  const [saved, setSaved] = useState(null);
  const [active, setActive] = useState("profile");
  const [projectTarget, setProjectTarget] = useState(null);
  const [pending, setPending] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadAdminPortfolio().then((current) => {
      if (cancelled) return;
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
    function warn(event) { event.preventDefault(); event.returnValue = ""; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const data = editor?.portfolio;
  const busy = Boolean(pending || uploading);
  const currentSection = sections.find(({ id }) => id === active);
  const status = pending === "save" ? "Mempublikasikan perubahan…"
    : pending === "reset" ? "Memulihkan konten…"
      : uploading ? "Mengunggah gambar…"
        : dirty ? "Perubahan belum dipublikasikan" : editor?.revision ? "Konten sudah tersimpan"
          : data ? "Menampilkan konten bawaan" : "Editor portofolio";

  function openSection(id, slug = null) {
    setProjectTarget(slug);
    setActive(id);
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
    setMessage({ text: "Draf dibuang." });
  }

  async function save(reset = false) {
    if (!editor || busy || (!reset && !dirty)) return;
    if (reset && !window.confirm("Kembalikan konten yang dipublikasikan ke versi bawaan? Draf editor akan ikut diganti.")) return;
    setPending(reset ? "reset" : "save");
    setMessage(null);
    try {
      const current = await writeAdminPortfolio(editor, reset ? "DELETE" : "PUT");
      setEditor(current);
      setSaved(current.portfolio);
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
            aria-current={active === id ? "page" : undefined} onClick={() => openSection(id)}>
            <Icon aria-hidden="true" />{label}
          </button>)}
        </nav>
        <label className="cms-mobile-nav" htmlFor="cms-section-picker">
          <span>Bagian editor</span>
          <span className="cms-mobile-select"><select id="cms-section-picker" value={active} onChange={(event) => openSection(event.target.value)}>
            {sections.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select><FiChevronDown aria-hidden="true" /></span>
        </label>
      </aside>
      <main className="cms-main">
        <div className="cms-publish-bar">
          <p className="cms-save-state" data-dirty={dirty} aria-live="polite">{status}</p>
          <div className="cms-publish-actions">
            {dirty && <button type="button" className="admin-button" disabled={busy} onClick={discard}>Buang draf</button>}
            <button type="button" className="admin-button admin-primary" disabled={!dirty || busy}
              onClick={() => save()}>{pending === "save" ? "Mempublikasikan…" : "Publikasikan perubahan"}</button>
          </div>
        </div>
        <header className="cms-section-header">
          <h1 tabIndex={-1} ref={heading}>{currentSection.label}</h1>
          {currentSection.description && <p>{currentSection.description}</p>}
        </header>
        {message && <p role={message.error ? "alert" : "status"} className="cms-message" data-error={Boolean(message.error)}>{message.error || message.text}</p>}
        {!data && (message?.error ? <button type="button" className="admin-button" onClick={() => {
          setMessage(null);
          setLoadAttempt((attempt) => attempt + 1);
        }}>Coba muat lagi</button> : <p role="status" className="cms-empty">Memuat konten…</p>)}
        {data && <fieldset disabled={busy} className="cms-editor">
          <legend className="sr-only">{currentSection.label}</legend>
          {active === "profile" ? <ProfileEditor profile={data.profile} education={data.education}
            onChange={(value) => update("profile", value)} onEducationChange={(value) => update("education", value)} onBusy={setUploading} />
            : active === "projects" ? <ProjectEditor projects={data.projects} featuredSlugs={data.featuredProjectSlugs} publishedProjects={saved.projects}
              initialProject={projectTarget} onChange={(value) => update("projects", value)} onToggleFeatured={toggleFeatured} onBusy={setUploading} />
              : active === "featuredProjectSlugs" ? <FeaturedProjectEditor projects={data.projects} slugs={data.featuredProjectSlugs}
                onChange={(value) => update("featuredProjectSlugs", value)} onEditProject={(slug) => openSection("projects", slug)} />
                : active === "settings" ? <section className="cms-settings" aria-labelledby="cms-reset-title">
                  <h2 id="cms-reset-title">Pulihkan konten bawaan</h2>
                  <p>Ini mengganti seluruh konten yang sedang terbit dan membuang perubahan draf.</p>
                  <button type="button" className="admin-button cms-danger" onClick={() => save(true)}>Reset ke bawaan</button>
                </section> : <CollectionEditor kind={active} rows={data[active]} onChange={(value) => update(active, value)} onBusy={setUploading} />}
        </fieldset>}
      </main>
    </div>
  </div>;
}
