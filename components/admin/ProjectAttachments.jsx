import { useState } from "react";
import { uploadAdminImage, uploadCv } from "@/lib/adminApi";
import { Field } from "./EditorFields";

export default function ProjectAttachments({items=[],onChange,onBusy}) {
  const [message,setMessage]=useState("");
  async function add(e){
    const file=e.target.files[0];
    e.target.value="";
    if(!file)return;
    setMessage("Mengunggah lampiran…");
    onBusy(true);
    try {
      const pdf=/\.pdf$/i.test(file.name);
      const src=pdf?(await uploadCv(file)).path:(await uploadAdminImage(file)).url;
      onChange([...items,{name:file.name.replace(/\.[^.]+$/,"").slice(0,250),src}]);
      setMessage("");
    }catch(error){setMessage(error.message.replaceAll("CV","PDF"));}
    finally{onBusy(false);}
  }
  return <>
    <p>Gunakan dokumentasi yang boleh dibagikan. Samarkan data pribadi dan kredensial. Gambar tersimpan di penyimpanan publik sejak diunggah.</p>
    {items.map((item,i)=>{
      function edit(patch){onChange(items.map((a,j)=>i===j?{...a,...patch}:a));}
      return <div key={item.src} className="cms-attachment">
        <Field label="Judul lampiran" value={item.name} maxLength={250} onChange={name=>edit({name})}/>
        <Field label="Judul (English)" value={item.name_en} onChange={name_en=>edit({name_en})}/>
        <a className="cms-inline-link" target="_blank" rel="noreferrer" href={item.src}>{item.src.endsWith(".pdf")?"Unduh PDF":"Lihat gambar"}</a>
        <button className="admin-button" type="button" onClick={()=>onChange(items.filter((_,j)=>i!==j))}>Lepas lampiran</button>
      </div>;
    })}
    {items.length<20 && <label>Tambah PDF atau gambar, maksimal 4 MB<input type="file" accept="application/pdf,image/jpeg,image/webp,image/png,image/avif" onChange={add}/></label>}
    {message && <p role="status">{message}</p>}
  </>;
}
