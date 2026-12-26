"use client";

import { createContext, useContext, useRef, useState } from "react";
import { studioImages } from "@/lib/studioCollection.mjs";
import { Field } from "./EditorFields";
import { uploadAdminImage } from "@/lib/adminApi";
import { isPortfolioImage, MAX_IMAGE_BYTES } from "@/lib/portfolioImages.mjs";

const Library=createContext([]);
export function MediaLibrary({portfolio,children}){
  const all=[portfolio.profile.photo,...(portfolio.profile.cvRoles || []).map(r=>r.proofImage),...studioImages(portfolio.studio),portfolio.studio?.seo?.image,
    ...(portfolio.studio?.playlist || []).map(s=>s.cover),...portfolio.techStack.map(t=>t.image),...portfolio.socialLinks.map(s=>s.image),
    ...portfolio.experiences.map(e=>e.image),...portfolio.certifications.flatMap(c=>[c.image,c.appendixImage]),...portfolio.projects.flatMap(p=>[...(p.images || []),...(p.media || []).flatMap(m=>[m.type==="image"?m.src:m.poster,m.src_en,m.shareImage,m.shareImage_en]),
      ...(p.sections || []).flatMap(s=>[s.image,s.image_en]),
      ...(p.caseStudy?.diagrams || []).flatMap(d=>[d.image,d.image_en])])];
  return <Library.Provider value={[...new Set(all.filter(src=>src && isPortfolioImage(src)))]}>{children}</Library.Provider>;
}
export default function ImageUpload({ label = "Gambar", value, onChange, onRemove, onBusy }) {
  const input = useRef(null);
  const images=useContext(Library);
  const [browse,setBrowse]=useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Ukuran gambar maksimal 4 MB.");
      return;
    }
    setUploading(true);
    onBusy(true);
    try {
      const { url } = await uploadAdminImage(file);
      onChange(url);
    } catch (cause) {
      setError(cause.message);
    } finally {
      onBusy(false);
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Field label={label} value={value} onChange={onChange}
        hint="Gunakan path gambar lokal atau unggah JPG, PNG, WebP, GIF, atau AVIF." />
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        hidden onChange={upload} aria-label={`Pilih file untuk ${label}`} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="admin-button" disabled={uploading} onClick={() => input.current?.click()}>
          {uploading ? "Mengunggah…" : "Unggah gambar"}
        </button>
        {!!images.length && <button type="button" className="admin-button" aria-expanded={browse} onClick={()=>setBrowse(!browse)}>Pustaka media</button>}
        {onRemove && <button type="button" className="admin-button" onClick={onRemove}>Lepas gambar</button>}
        {isPortfolioImage(value) && (
          // eslint-disable-next-line @next/next/no-img-element -- Small preview supports uncommitted URL values.
          <img src={value} alt="" width={48} height={48} className="size-12 rounded object-cover" />
        )}
      </div>
      {browse && <div className="media-library">{images.map(src=><button type="button" key={src} onClick={()=>{onChange(src);setBrowse(false);}}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Preview from the current draft. */}
        <img src={src} alt="" loading="lazy"/>{src.split("/").pop().slice(-24)}</button>)}</div>}
      {error && <p role="alert" className="cms-danger text-sm">{error}</p>}
    </div>
  );
}
