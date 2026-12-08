"use client";

import ImageUpload from "./ImageUpload";
import { Field, RecordFields, Records } from "./EditorFields";
import { portraitEdition } from "@/lib/portfolioPortraits.mjs";

const profileFields = [
  { name: "name", label: "Nama" }, { name: "email", label: "Email", type: "email" },
  { name: "headline", label: "Headline" }, { name: "headline_en", label: "Headline (English)" },
  { name: "about", label: "Tentang (Indonesia)", multiline: true },
  { name: "about_en", label: "Tentang (English)", multiline: true },
  { name: "cvPath", label: "Path CV utama" },
];
const educationFields = [
  { name: "institution", label: "Institusi" },
  { name: "period", label: "Periode (Indonesia)" }, { name: "period_en", label: "Periode (English)" },
  { name: "major", label: "Jurusan (Indonesia)" }, { name: "major_en", label: "Jurusan (English)" },
  { name: "faculty", label: "Fakultas (Indonesia)" }, { name: "faculty_en", label: "Fakultas (English)" },
  { name: "gpa", label: "IPK" },
];

export default function ProfileEditor({ profile, education, onChange, onEducationChange, onBusy }) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold">Profil</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <RecordFields record={profile} fields={profileFields} onChange={onChange} />
        </div>
        <ImageUpload label="Foto profil" value={profile.photo} onBusy={onBusy}
          onChange={(photo) => onChange({ ...profile, photo, photoEdition: portraitEdition })}
          onRemove={profile.photo ? () => onChange({ ...profile, photo: "" }) : null} />
        <Field label="Peran, satu per baris" value={(profile.roles || []).join("\n")}
          multiline onChange={(value) => onChange({ ...profile, roles: value.split("\n") })} />
      </section>
      <Records title="Pendidikan" rows={education} fields={educationFields} onChange={onEducationChange} />
    </div>
  );
}
