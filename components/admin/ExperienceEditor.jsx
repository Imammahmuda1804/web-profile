"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { FiEye, FiPlus, FiTrash2 } from "react-icons/fi";
import { boardPhotos } from "@/lib/studioCollection.mjs";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";
import { Field, RecordFields } from "./EditorFields";
import ImageUpload from "./ImageUpload";
import { Preview } from "./StudioEditor";

const experiences = [
  { name: "title", label: "Judul (Indonesia)" }, { name: "title_en", label: "Judul (English)" },
  { name: "date", label: "Periode (Indonesia)" }, { name: "date_en", label: "Periode (English)" },
  { name: "subtitle", label: "Institusi atau perusahaan" }, { name: "subtitle_en", label: "Institusi (English)" },
  { name: "description", label: "Deskripsi (Indonesia)", multiline: true },
  { name: "description_en", label: "Deskripsi (English)", multiline: true },
  { name: "contribution", label: "Kontribusi pribadi (opsional)", multiline: true },
  { name: "contribution_en", label: "Kontribusi pribadi (English)", multiline: true },
];

export default function ExperienceEditor({ initialId, portfolio, rows, onChange, onBusy }) {
  const [selectedId, select] = useState(initialId ?? null);
  const [preview, setPreview] = useState(null);
  const drag = useRef(null);
  const heading = useRef(null);
  const currentRow = useRef(null);
  const selected = rows.find(row => row.id === selectedId) || rows[0];
  const index = rows.indexOf(selected);
  const photos = boardPhotos(rows);

  function focusEntry(id) {
    select(id);
    requestAnimationFrame(() => {
      currentRow.current?.scrollIntoView({block:"nearest"});
      heading.current?.focus();
    });
  }
  function add() {
    const row = { id: crypto.randomUUID(), type: "work", title: "", image: "" };
    onChange([row, ...rows]);
    focusEntry(row.id);
  }
  function reorder(from, to) {
    if (from === to || !rows[from] || !rows[to]) return;
    const next = [...rows];
    next.splice(to, 0, ...next.splice(from, 1));
    select(rows[from].id);
    onChange(next);
    requestAnimationFrame(() => currentRow.current?.scrollIntoView({block:"nearest"}));
  }
  function update(record) {
    onChange(rows.map((row, i) => i === index ? record : row));
  }
  function remove() {
    const next = rows.filter((_, i) => i !== index);
    onChange(next);
    focusEntry((next[index] || next.at(-1))?.id);
  }

  return <div className="cms-project-workbench">
    <section className="cms-project-directory" aria-labelledby="experience-order">
      <div className="cms-list-head">
        <h2 id="experience-order">Urutan pengalaman</h2>
        <button className="admin-button" type="button" onClick={add}><FiPlus aria-hidden/>Tambah pengalaman</button>
      </div>
      <p className="text-sm text-muted">Papan 3D menampilkan lima foto pertama. Semua pengalaman tetap muncul di daftar lengkap.</p>
      {rows.length > 0 && <>
        <ol className="cms-directory-list cms-experience-list">
          {rows.map((row, i) => {
            const rank = photos.findIndex(photo => photo.index === i);
            const hasImage = isPortfolioImage(row.image);
            return <li key={row.id} draggable onDragStart={event => {
              if (event.currentTarget.querySelector("button").matches(":disabled")) {
                event.preventDefault();
                return;
              }
              drag.current = i;
              event.dataTransfer.setData("text/plain", String(row.id));
              event.dataTransfer.effectAllowed = "move";
            }} onDragEnd={() => { drag.current = null; }}
              onDragOver={event => event.preventDefault()} onDrop={event => {
                event.preventDefault();
                reorder(drag.current, i);
                drag.current = null;
              }}>
              <button ref={index === i ? currentRow : null} type="button" aria-pressed={index === i} onClick={() => focusEntry(row.id)}>
                <span>{row.title || "Pengalaman baru"}
                  <small>{rank >= 0 ? "Foto " + (rank + 1) + " di papan" : hasImage ? "Foto di detail dan album" : "Tanpa foto"}</small>
                </span>
                {hasImage && <Image unoptimized src={row.image} alt="" width={54} height={38} draggable={false}/>}
              </button>
            </li>;
          })}
        </ol>
        <div className="flex flex-wrap items-center gap-2">
          {[-1,1].map(step => <button className="admin-button" key={step} type="button" disabled={!rows[index + step]}
            onClick={() => reorder(index, index + step)}>{step < 0 ? "Naik" : "Turun"}</button>)}
          <span className="text-sm text-muted" aria-live="polite">Urutan {index + 1} dari {rows.length}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-button" onClick={() => setPreview("desktop")}><FiEye aria-hidden/>Pratinjau papan</button>
          <button type="button" className="admin-button" onClick={() => setPreview("mobile")}>Pratinjau ponsel</button>
        </div>
      </>}
    </section>
    {selected && <section key={selected.id} className="cms-project-fields">
      <div className="cms-project-fields-head">
        <h2 ref={heading} tabIndex={-1}>{selected.title || "Pengalaman baru"}</h2>
      </div>
      <ImageUpload label="Foto pengalaman" value={selected.image} onBusy={onBusy}
        onChange={image => update({ ...selected, image })}
        onRemove={selected.image ? () => update({ ...selected, image: "" }) : null} />
      <div className="cms-project-form-grid">
        <RecordFields fields={experiences} record={selected} onChange={update} />
        {["bullets", "bullets_en"].map((key,i) =>
          <Field key={key} label={i ? "Rincian (English)" : "Rincian (Indonesia)"} multiline hint="Satu poin per baris."
            value={(selected[key] || []).join("\n")}
            onChange={v => update({ ...selected, [key]: v ? v.split("\n") : [] })} />)}
      </div>
      <button type="button" className="admin-button cms-danger" onClick={remove}><FiTrash2 aria-hidden/>Hapus pengalaman</button>
    </section>}
    {preview && <Preview portfolio={portfolio} id="experience" mobile={preview === "mobile"} close={() => setPreview(null)} />}
  </div>;
}
