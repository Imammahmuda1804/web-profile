"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadAdminPortfolio, logoutAdmin, writeAdminPortfolio } from "@/lib/adminApi";
import ProfileEditor from "@/components/admin/ProfileEditor";
import ProjectEditor from "@/components/admin/ProjectEditor";
import CollectionEditor from "@/components/admin/CollectionEditor";

const tabs = [
  ["profile", "Profil"], ["experiences", "Pengalaman"], ["projects", "Proyek"],
  ["certifications", "Sertifikasi"], ["skillCategories", "Keahlian"], ["techStack", "Logo teknologi"], ["socialLinks", "Sosial"],
];

export default function AdminPage() {
  const router = useRouter();
  const [editor, setEditor] = useState(null);
  const [saved, setSaved] = useState(null);
  const [active, setActive] = useState("profile");
  const [pending, setPending] = useState(false);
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
  const busy = pending || uploading;

  function update(key, value) {
    setEditor((current) => ({ ...current, portfolio: { ...current.portfolio, [key]: value } }));
  }

  async function save(reset = false) {
    if (!editor || busy || (!reset && !dirty)) return;
    if (reset && !window.confirm("Kembalikan konten yang dipublikasikan ke versi bawaan? Draf editor akan ikut diganti.")) return;
    setPending(true);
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
      setPending(false);
    }
  }

  async function logout() {
    if (dirty && !window.confirm("Keluar dan buang perubahan draf?")) return;
    setPending(true);
    try {
      await logoutAdmin();
      router.replace("/admin/login");
    } catch (error) {
      setMessage({ error: error.message });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <h1 className="font-display text-xl font-bold">Editor portofolio</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Link className="admin-button" href="/" onClick={(event) => {
              if (dirty && !window.confirm("Tinggalkan editor dan buang draf?")) event.preventDefault();
            }}>Lihat situs</Link>
            <button className="admin-button" type="button" disabled={busy} onClick={logout}>Keluar</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-7 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <p className="text-sm text-muted">{dirty ? "Ada perubahan dalam draf." : "Konten portofolio"}</p>
          <div className="flex items-center gap-2">
            <button type="button" className="admin-button" disabled={!editor || busy} onClick={() => save(true)}>Reset ke bawaan</button>
            <button type="button" className="admin-button admin-primary" disabled={!dirty || busy}
              onClick={() => save()}>{pending ? "Memproses…" : "Simpan perubahan"}</button>
          </div>
        </div>
        {message && <p role={message.error ? "alert" : "status"}
          className={message.error ? "text-sm text-red-400" : "text-sm text-accent"}>{message.error || message.text}</p>}
        {!data && (message?.error ? <button type="button" className="admin-button" onClick={() => {
          setMessage(null);
          setLoadAttempt((attempt) => attempt + 1);
        }}>Coba muat lagi</button> : <p role="status" className="text-muted">Memuat konten…</p>)}
        {data && <fieldset disabled={busy} className="min-w-0 space-y-6">
          <legend className="sr-only">Konten portofolio</legend>
          <nav aria-label="Bagian editor" className="flex flex-wrap gap-2">
            {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={active === key}
              className={`admin-button ${active === key ? "admin-primary" : ""}`}
              onClick={() => setActive(key)}>{label}</button>)}
          </nav>
          {active === "profile" ? <ProfileEditor profile={data.profile} education={data.education}
            onChange={(value) => update("profile", value)} onEducationChange={(value) => update("education", value)}
            onBusy={setUploading} />
            : active === "projects" ? <ProjectEditor projects={data.projects}
              onChange={(value) => update("projects", value)} onBusy={setUploading} />
              : <CollectionEditor kind={active} rows={data[active]} onChange={(value) => update(active, value)} onBusy={setUploading} />}
        </fieldset>}
      </main>
    </>
  );
}
