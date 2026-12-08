"use client";

import { Field, Records } from "./EditorFields";
import ImageUpload from "./ImageUpload";

const experiences = [
  { name: "title", label: "Judul (Indonesia)" }, { name: "title_en", label: "Judul (English)" },
  { name: "date", label: "Periode (Indonesia)" }, { name: "date_en", label: "Periode (English)" },
  { name: "subtitle", label: "Institusi atau perusahaan" },
  { name: "description", label: "Deskripsi (Indonesia)", multiline: true },
  { name: "description_en", label: "Deskripsi (English)", multiline: true },
];
const name = { name: "name", label: "Nama" };
const credentials = [name, { name: "name_en", label: "Nama (English)" },
  { name: "field", label: "Bidang" }, { name: "field_en", label: "Bidang (English)" },
  { name: "issuer", label: "Penerbit" }, { name: "certificateUrl", label: "URL dokumen resmi", type: "url" },
  { name: "issuedDate", label: "Tanggal terbit" }, { name: "issuedDate_en", label: "Tanggal terbit (English)" },
  { name: "validity", label: "Masa berlaku" }, { name: "validity_en", label: "Masa berlaku (English)" }];
const social = [name, { name: "href", label: "URL", type: "url" }];
const achievements = [
  { name: "title", label: "Judul prestasi" }, { name: "title_en", label: "Judul prestasi (English)" },
  { name: "institution", label: "Institusi" }, { name: "period", label: "Periode" },
  { name: "period_en", label: "Periode (English)" },
  { name: "description", label: "Deskripsi", multiline: true },
  { name: "description_en", label: "Deskripsi (English)", multiline: true },
];

export default function CollectionEditor({ kind, rows, onChange, onBusy }) {
  if (kind === "achievements") {
    return <Records title="Prestasi" rows={rows} fields={achievements} onChange={onChange}
      create={() => ({ id: crypto.randomUUID(), title: "", institution: "" })} />;
  }

  if (kind === "certifications") {
    return <Records title="Sertifikasi" rows={rows} fields={credentials} onChange={onChange}
      create={() => ({ id: crypto.randomUUID(), name: "", field: "", image: "" })}>
      {(row, update) => <div className="grid gap-4 sm:grid-cols-2">
        <ImageUpload label="Gambar sertifikat" value={row.image} onBusy={onBusy}
          onChange={(image) => update({ ...row, image })}
          onRemove={row.image ? () => update({ ...row, image: "" }) : null} />
        <ImageUpload label="Gambar lampiran" value={row.appendixImage} onBusy={onBusy}
          onChange={(appendixImage) => update({ ...row, appendixImage })}
          onRemove={row.appendixImage ? () => update({ ...row, appendixImage: "" }) : null} />
      </div>}
    </Records>;
  }

  if (kind === "experiences") {
    return <Records title="Pengalaman" rows={rows} fields={experiences} onChange={onChange}
      create={() => ({ id: crypto.randomUUID(), title: "", type: "work" })}>
      {(row, update) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipe pengalaman" value={row.type} onChange={(type) => update({ ...row, type })} />
          <Field label="Rincian pengalaman, satu per baris" multiline value={(row.bullets || []).join("\n")}
            onChange={(value) => update({ ...row, bullets: value.split("\n") })} />
        </div>
      )}
    </Records>;
  }

  if (kind === "skillCategories") {
    return <Records title="Keahlian" rows={rows} fields={[{ name: "title", label: "Kategori" },
      { name: "title_en", label: "Kategori (English)" }]} onChange={onChange}
      create={() => ({ id: crypto.randomUUID(), title: "", items: [] })}>
      {(row, update) => <Field label="Keahlian, satu per baris" multiline
        value={row.items.map((item) => item.name).join("\n")}
        onChange={(value) => update({ ...row, items: value.split("\n").map((name, index) =>
          ({ ...row.items[index], name })) })} />}
    </Records>;
  }

  const socialLinks = kind === "socialLinks";
  return <Records title={socialLinks ? "Tautan sosial" : "Logo teknologi"} rows={rows}
    fields={socialLinks ? social : [name]} onChange={onChange}
    create={() => ({ id: crypto.randomUUID(), name: "", href: "", image: "" })}>
    {(row, update) => <ImageUpload label="Logo" value={row.image} onBusy={onBusy}
      onChange={(image) => update({ ...row, image })}
      onRemove={row.image ? () => update({ ...row, image: "" }) : null} />}
  </Records>;
}
