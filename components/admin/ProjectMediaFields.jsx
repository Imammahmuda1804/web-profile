import { FiPlus, FiTrash2 } from "react-icons/fi";
import ImageUpload from "./ImageUpload";
import { Field, RecordFields } from "./EditorFields";

export default function ProjectMediaFields({ project, update, onBusy }) {
  const media = project.media || [];
  const metrics = project.metrics || [];
  const replace = (key, rows, index, item) => update({ ...project, [key]: rows.map((row, position) => position === index ? item : row) });
  const remove = (key, rows, index) => update({ ...project, [key]: rows.filter((_, position) => position !== index) });
  const append = (key, rows, item) => update({ ...project, [key]: [...rows, item] });

  return <>
    <details className="cms-project-group">
      <summary>Gambar, video, dan teks alternatif</summary>
      <div className="cms-project-group-body">
        {media.map((item, index) => {
          const change = (next) => replace("media", media, index, next);
          return <fieldset key={index} className="cms-project-form-grid">
            <legend>{item.type === "video" ? "Video" : "Gambar"} {index + 1}</legend>
            {item.type === "video" ? <>
              <Field label="URL video MP4 atau WebM" value={item.src} onChange={(src) => change({ ...item, src })} />
              <ImageUpload label="Poster video" value={item.poster} onBusy={onBusy} onChange={(poster) => change({ ...item, poster })} />
              <Field label="URL takarir WebVTT" value={item.captions} onChange={(captions) => change({ ...item, captions })} />
            </> : <ImageUpload label="Gambar" value={item.src} onBusy={onBusy} onChange={(src) => change({ ...item, src })} />}
            <RecordFields record={item} onChange={change} fields={[
              { name: "alt", label: "Teks alternatif atau judul video" },
              { name: "alt_en", label: "Teks alternatif (English)" },
              { name: "description", label: "Deskripsi atau transkrip media", multiline: true },
              { name: "description_en", label: "Deskripsi atau transkrip (English)", multiline: true },
            ]} />
            <button type="button" className="admin-button cms-danger" onClick={() => remove("media", media, index)}><FiTrash2 aria-hidden="true" />Hapus media</button>
          </fieldset>;
        })}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-button" onClick={() => append("media", media, { type: "image", src: "" })}><FiPlus aria-hidden="true" />Tambah gambar</button>
          <button type="button" className="admin-button" onClick={() => append("media", media, { type: "video", src: "" })}><FiPlus aria-hidden="true" />Tambah video</button>
        </div>
      </div>
    </details>
    <details className="cms-project-group">
      <summary>Metrik proyek</summary>
      <div className="cms-project-group-body">
        {metrics.map((item, index) => {
          const change = (next) => replace("metrics", metrics, index, next);
          return <fieldset key={index} className="cms-project-form-grid">
            <legend>Metrik {index + 1}</legend>
            <RecordFields record={item} onChange={change} fields={[
              { name: "label", label: "Label metrik" }, { name: "label_en", label: "Label (English)" }, { name: "unit", label: "Satuan, misalnya %" },
            ]} />
            <Field label="Nilai" hint="Gunakan titik atau koma untuk desimal." value={item.value} onChange={(value) => change({ ...item, value })} />
            <button type="button" className="admin-button cms-danger" onClick={() => remove("metrics", metrics, index)}><FiTrash2 aria-hidden="true" />Hapus metrik</button>
          </fieldset>;
        })}
        <button type="button" className="admin-button" onClick={() => append("metrics", metrics, { label: "", value: null })}><FiPlus aria-hidden="true" />Tambah metrik</button>
      </div>
    </details>
  </>;
}
