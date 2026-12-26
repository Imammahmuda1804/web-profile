import ProjectListControls from "./ProjectListControls";
import { FiPlus } from "react-icons/fi";
import ImageUpload from "./ImageUpload";
import { Field, RecordFields } from "./EditorFields";

function ScreenSettings({item,change,onBusy}) {
  function imageField(key,label){
    return <ImageUpload label={label} value={item[key]} onBusy={onBusy}
      onChange={value=>change({...item,[key]:value})}
      onRemove={item[key]?()=>change({...item,[key]:""}):undefined}/>;
  }
  const image=item.type==="image";
  const box=item.highlight;
  const invalid=box && (!box[2] || !box[3] || box[0]+box[2]>100 || box[1]+box[3]>100);
  const position=item.position || [50,50];
  return <>
    {image && <details>
      <summary className="cursor-pointer">Titik fokus sampul</summary>
      <p>Gunakan untuk menjaga area penting saat sampul dipotong. Gambar galeri tetap utuh.</p>
      {["Horizontal","Vertikal"].map((label,i)=><label className="block" key={label}>{label} · {position[i]}%
        <input type="range" className="w-full" min="0" max="100" value={position[i]}
          onChange={event=>change({...item,position:position.map((n,j)=>i===j?Number(event.target.value):n)})}/>
      </label>)}
      <button type="button" className="admin-button" onClick={()=>change({...item,position:undefined})}>Tampilkan utuh</button>
    </details>}
    {image && item.demo && <>
      <label><input type="checkbox" checked={!!box} onChange={e=>change({...item,highlight:e.target.checked?[10,10,40,30]:undefined})}/> Sorot area di layar simulasi</label>
      {box && <div className="cms-project-form-grid">
        {["Jarak dari kiri","Jarak dari atas","Lebar","Tinggi"].map((label,i)=>
          <label key={label}>{label} (%)
            <input className="admin-input w-full" type="number" step="any" min={i<2?0:0.01} max="100" value={box[i]}
              onChange={e=>change({...item,highlight:box.map((v,j)=>i===j?Math.max(0,Math.min(100,Number(e.target.value))):v)})}/>
          </label>)}
        {invalid && <p role="alert">Pastikan kotak sorotan berada di dalam gambar dan ukurannya lebih dari nol.</p>}
      </div>}
    </>}
    <details>
      <summary className="cursor-pointer">Versi bahasa Inggris dan gambar pratinjau tautan</summary>
      <div className="cms-project-form-grid mt-3">
        {image && imageField("src_en","Gambar (English)")}
        {imageField("shareImage","Pratinjau tautan jika menjadi sampul")}
        {imageField("shareImage_en","Pratinjau tautan (English)")}
      </div>
    </details>
  </>;
}

export default function ProjectMediaFields({ field, project, update, onBusy }) {
  const media = project.media || [];
  const metrics = project.metrics || [];
  const replace = (key, rows, index, item) => update({ ...project, [key]: rows.map((row, position) => position === index ? item : row) });
  const append = (key, rows, item) => update({ ...project, [key]: [...rows, item] });

  return field==="media" ? (
      <div className="cms-project-group-body">
        <p>Galeri mendahulukan gambar simulasi. Urutan proyektor mengikuti daftar ini. Jika sampul belum dipilih, kartu memakai gambar atau poster pertama di galeri.</p>
        {media.map((item, index) => {
          const change = (next) => replace("media", media, index, next);
          return <fieldset key={index} className="cms-project-item">
            <legend>{item.type === "video" ? "Video" : "Gambar"} {index + 1}</legend>
            <div className="cms-project-categories">
              <label><input type="checkbox" checked={!!item.cover} onChange={e=>update({...project,
                media:media.map((m,i)=>({...m,cover:e.target.checked && i===index}))})}/>Sampul</label>
              {item.type==="image" && <label><input type="checkbox" checked={item.gallery!==false}
                onChange={e=>change({...item,gallery:e.target.checked})}/>Galeri</label>}
              <label><input type="checkbox" checked={item.projector!==false}
                onChange={e=>change({...item,projector:e.target.checked})}/>Proyektor</label>
              {item.type==="image" && <label><input type="checkbox" checked={!!item.demo}
                onChange={e=>change({...item,demo:e.target.checked,highlight:e.target.checked?item.highlight:undefined})}/>Simulasi</label>}
            </div>
            <div className="cms-project-form-grid">
            {item.type === "video" ? <>
              <Field label="URL video MP4 atau WebM" value={item.src} onChange={(src) => change({ ...item, src })} />
              <ImageUpload label="Poster video" value={item.poster} onBusy={onBusy} onChange={(poster) => change({ ...item, poster })} />
              <Field label="URL takarir WebVTT" value={item.captions} onChange={(captions) => change({ ...item, captions })} />
            </> : <ImageUpload label="Gambar" value={item.src} onBusy={onBusy} onChange={(src) => change({ ...item, src, highlight:undefined })} />}
            <RecordFields record={item} onChange={change} fields={[
              { name: "label", label: "Judul layar" }, { name: "label_en", label: "Judul layar (English)" },
              { name: "alt", label: "Teks alternatif atau judul video" },
              { name: "alt_en", label: "Teks alternatif (English)" },
              { name: "description", label: "Deskripsi atau transkrip media", multiline: true },
              { name: "description_en", label: "Deskripsi atau transkrip (English)", multiline: true },
            ]} />
            </div>
            {item.type==="image" && <label>Perbandingan gambar di galeri
              <select className="admin-input w-full" value={item.comparison || ""} onChange={event=>{
                const comparison=event.target.value || undefined;
                update({...project,media:media.map((m,i)=>i===index?{...m,comparison,...(comparison?{gallery:true}:{})}:
                  comparison && m.comparison===comparison?{...m,comparison:undefined}:m)});
              }}>
                <option value="">Tanpa perbandingan</option>
                <option value="before">Sebelum</option>
                <option value="after">Sesudah</option>
              </select>
            </label>}
            <ScreenSettings item={item} change={change} onBusy={onBusy}/>
            <ProjectListControls items={media} index={index} name="media" onChange={media=>update({...project,media})}/>
          </fieldset>;
        })}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-button" onClick={() => append("media", media, { type: "image", src: "" })}><FiPlus aria-hidden="true" />Tambah gambar</button>
          <button type="button" className="admin-button" onClick={() => append("media", media, { type: "video", src: "" })}><FiPlus aria-hidden="true" />Tambah video</button>
        </div>
      </div>
  ) : (
      <div className="cms-project-group-body">
        {metrics.map((item, index) => {
          const change = (next) => replace("metrics", metrics, index, next);
          return <fieldset key={index} className="cms-project-item">
            <legend>Metrik {index + 1}</legend>
            <div className="cms-project-form-grid">
            <RecordFields record={item} onChange={change} fields={[
              { name: "label", label: "Label metrik" }, { name: "label_en", label: "Label (English)" }, { name: "unit", label: "Satuan, misalnya %" },
            ]} />
            <Field label="Nilai" hint="Gunakan titik atau koma untuk desimal." value={item.value} onChange={(value) => change({ ...item, value })} />
            </div>
            <ProjectListControls items={metrics} index={index} name="metrik" onChange={metrics=>update({...project,metrics})}/>
          </fieldset>;
        })}
        <button type="button" className="admin-button" onClick={() => append("metrics", metrics, { label: "", value: null })}><FiPlus aria-hidden="true" />Tambah metrik</button>
      </div>
  );
}
