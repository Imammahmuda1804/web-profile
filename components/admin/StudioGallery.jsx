import { topics } from "@/lib/studioStyles.mjs";
import Image from "next/image";
import { Field } from "./EditorFields";
import ImageUpload from "./ImageUpload";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";
import { albumEntry, collection, photoStyle, printKeys } from "@/lib/studioCollection.mjs";

const fields={title:"Judul",title_en:"Judul Inggris",date:"Tanggal",location:"Lokasi",description:"Cerita",description_en:"Cerita Inggris"};
export default function StudioGallery({settings,change,onBusy}){
  const {art,hiddenProps,photos}=settings;
  function swap(i,j){
    const next=photos.slice();
    [next[i],next[j]]=[next[j],next[i]];
    change("photos",next);
  }
  return <>
    <details className="cms-fold"><summary>Album kamera</summary><div className="studio-editor">
    <p>Atur potongan foto tanpa mengubah berkas asli. Foto dari menu Pengalaman juga muncul di album. Jika album kosong, kamera menampilkan foto profil.</p>
    {["travelPhoto","exchangePhoto"].map(key=>settings[key] && <div className="studio-row" key={key}>
      <Image unoptimized src={settings[key]} width={70} height={50} alt="Foto dari papan lama"/>
      <p>Foto dari papan lama tanpa pengalaman yang cocok. Pilih dari pustaka media untuk mengaitkannya kembali.</p>
      <button type="button" className="admin-button" onClick={()=>change(key,"")}>Lepas dari album</button>
    </div>)}
    {photos.map((value,i)=>{
      const photo=albumEntry(value);
      const edit=(key,next)=>change("photos",photos.map((p,j)=>i===j?{...photo,[key]:next}:p));
      return <details key={i} className="studio-record">
        <summary>{i+1}. {photo.title || "Foto album"}</summary>
        <ImageUpload value={photo.src} onBusy={onBusy} label={"Foto album "+(i+1)} onChange={src=>edit("src",src)}/>
        <div className="studio-fields">
          {isPortfolioImage(photo.src) && <div className="studio-crop"><Image unoptimized fill alt="Pratinjau potongan foto" src={photo.src} style={photoStyle(photo)}/></div>}
          <div>{[["zoom","Perbesaran",100,300],["focusX","Posisi horizontal",0,100],["focusY","Posisi vertikal",0,100]].map(([key,label,min,max])=>{
            const current=photo[key]??(min||50);
            return <label key={key}>{label}<output>{current}%</output>
              <input type="range" min={min} max={max} value={current} onChange={e=>edit(key,e.target.valueAsNumber)}/></label>;
          })}</div>
          {Object.entries(fields).map(([key,label])=><Field key={key} label={label} value={photo[key]} multiline={key.startsWith("description")} onChange={v=>edit(key,v)}/>)}
        </div>
        <div className="studio-row">
          <button type="button" className="admin-button" disabled={!i} onClick={()=>swap(i,i-1)}>Naik</button>
          <button type="button" className="admin-button" disabled={i===photos.length-1} onClick={()=>swap(i,i+1)}>Turun</button>
          <button type="button" className="admin-button" onClick={()=>change("photos",photos.filter((_,j)=>i!==j))}>Hapus dari album</button>
        </div>
      </details>;
    })}
    <button type="button" className="admin-button" disabled={photos.length>=20} onClick={()=>change("photos",[...photos,{src:""}])}>Tambah foto album</button>
    </div></details>
    <details className="cms-fold"><summary>Catatan After Hours</summary><div className="studio-editor">
    <p>Isi catatan pribadi di buku hijau. Kosongkan teks untuk menyembunyikan halaman pada bahasa tersebut. Maksimal 500 karakter per bahasa.</p>
    {Object.entries(topics).map(([key,[title]])=><details key={key} className="studio-record">
      <summary>{title}</summary>
      {["id","en"].map(lang=><Field multiline maxLength={500} key={lang} label={lang==="id"?"Indonesia":"Inggris"}
        value={settings.afterHours[key][lang]} onChange={value=>change("afterHours",{...settings.afterHours,[key]:{...settings.afterHours[key],[lang]:value}})}/>)}
    </details>)}
    </div></details>
    <details className="cms-fold"><summary>Koleksi 3D</summary><div className="studio-editor">
    <p>Pilih benda yang tampil di studio interaktif. Sampul dan poster memakai rasio 2∶3. Gunakan gambar persegi untuk stiker bundar. Kosongkan untuk kembali ke ilustrasi bawaan.</p>
    {Object.entries(collection).map(([key,[title]])=>{
      const enabled=!hiddenProps.includes(key);
      return <div key={key} className="studio-prop">
        <label><input type="checkbox" checked={enabled} onChange={()=>change("hiddenProps",enabled?[...hiddenProps,key]:hiddenProps.filter(id=>id!==key))}/>{title}</label>
        {enabled && printKeys.includes(key) && <details className="studio-record"><summary>Ganti gambar</summary>
          <ImageUpload label={"Gambar "+title} value={art[key]||""} onBusy={onBusy} onChange={src=>change("art",{...art,[key]:src})} onRemove={()=>change("art",{...art,[key]:""})}/>
        </details>}
      </div>;
    })}
    </div></details>
  </>;
}
