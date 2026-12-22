"use client";

import Image from "next/image";
import { useState } from "react";
import { homeSeo } from "@/lib/publication.mjs";
import { siteUrl } from "@/lib/portfolioRoutes.mjs";
import ImageUpload from "./ImageUpload";
import { RecordFields, Records } from "./EditorFields";
import { portraitEdition } from "@/lib/portfolioPortraits.mjs";

const profileFields = [
  { name: "name", label: "Nama" }, { name: "email", label: "Email", type: "email" },
  { name: "headline", label: "Headline" }, { name: "headline_en", label: "Headline (English)" },
  { name: "introLine", label: "Kalimat pendamping di beranda", multiline: true },
  { name: "introLine_en", label: "Kalimat pendamping (English)", multiline: true },
  { name: "about", label: "Tentang (Indonesia)", multiline: true },
  { name: "about_en", label: "Tentang (English)", multiline: true },
  { name: "location", label: "Lokasi" }, { name: "location_en", label: "Lokasi (English)" },
  { name: "valueProposition", label: "Perkenalan di monitor", multiline:true },
  { name: "valueProposition_en", label: "Perkenalan (English)", multiline:true },
];
const educationFields = [
  { name: "institution", label: "Institusi" },
  { name: "period", label: "Periode (Indonesia)" }, { name: "period_en", label: "Periode (English)" },
  { name: "major", label: "Jurusan (Indonesia)" }, { name: "major_en", label: "Jurusan (English)" },
  { name: "faculty", label: "Fakultas (Indonesia)" }, { name: "faculty_en", label: "Fakultas (English)" },
  { name: "gpa", label: "IPK" },
];

export function EducationEditor({ rows, onChange }) {
  return <Records title="Pendidikan" rows={rows} fields={educationFields} onChange={onChange}
    create={() => ({ id: crypto.randomUUID(), institution: "" })} />;
}

export default function ProfileEditor({ profile, onChange, onBusy, settings, change }) {
  const seo={...settings.seo};
  for(const language of ["id","en"]){
    const page=homeSeo(profile,seo,language);
    const suffix=language==="en"?"_en":"";
    for(const field of ["title","description"]){
      const key=field+suffix;
      if(["Portofolio Imam Mahmuda","Imam Mahmuda Portofolio","Website ini berisi portofolio Imam Mahmuda","This website contain portofolio of imam mahmuda"].includes(seo[key]))seo[key]=page[field];
    }
  }
  const [language,setLanguage]=useState("id");
  const page=homeSeo(profile,seo,language);
  const defaults=homeSeo(profile,{},language);
  const suffix=language==="en"?"_en":"";
  const url=new URL(language==="en"?"/en":"/",siteUrl);
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordFields record={profile} fields={profileFields} onChange={onChange} />
        </div>
        <ImageUpload label="Foto profil" value={profile.photo} onBusy={onBusy}
          onChange={(photo) => onChange({ ...profile, photo, photoEdition: portraitEdition })}
          onRemove={profile.photo ? () => onChange({ ...profile, photo: "" }) : null} />
        <label><input type="checkbox" checked={settings.available} onChange={e=>change("available",e.target.checked)}/> Tampilkan status terbuka untuk peluang kerja</label>
      </section>
      <details className="cms-fold">
        <summary>Hasil pencarian dan pratinjau tautan</summary>
        <div className="studio-editor">
          <div className="studio-fields">
            {Object.entries({title:"Judul halaman",title_en:"Judul (English)",description:"Deskripsi pencarian",description_en:"Deskripsi (English)"}).map(([key,label])=>
              <label key={key}>{label}<input value={seo[key] || ""} maxLength={key.startsWith("title")?95:220} onChange={e=>change("seo",{...seo,[key]:e.target.value})}/></label>)}
          </div>
          <div className="cms-seo-preview">
            <label>Simulasi pratinjau<select value={language} onChange={e=>setLanguage(e.target.value)}>
              <option value="id">Indonesia</option><option value="en">English</option>
            </select></label>
            <button type="button" className="admin-button" onClick={()=>change("seo",{...seo,["title"+suffix]:defaults.title,["description"+suffix]:defaults.description})}>
              Gunakan saran judul dan deskripsi
            </button>
            <p>Kolom kosong dan teks percobaan memakai saran otomatis. Hasil asli dapat berbeda.</p>
            <h3>Pencarian Google</h3>
            <div className="search-example"><small>{url.href}</small><strong>{page.title}</strong><p>{page.description}</p></div>
            <h3>Saat dibagikan</h3>
            <div className="share-example">
              <Image unoptimized src={page.image} alt="" width={600} height={315}/>
              <div><small>{url.hostname}</small><strong>{page.title}</strong><p>{page.description}</p></div>
            </div>
          </div>
          <ImageUpload label="Gambar pratinjau tautan" value={seo.image || ""} onBusy={onBusy} onChange={image=>change("seo",{...seo,image})}/>
        </div>
      </details>
    </div>
  );
}
