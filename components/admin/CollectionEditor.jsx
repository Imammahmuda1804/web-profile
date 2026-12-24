"use client";

import { Field, Records } from "./EditorFields";
import ImageUpload from "./ImageUpload";
import ExperienceEditor from "./ExperienceEditor";

const name = { name: "name", label: "Nama" };
const credentials = [name, {name:"shortName",label:"Judul ringkas (opsional)"}, {name:"shortName_en",label:"Judul ringkas (English)"}, { name: "name_en", label: "Nama (English)" },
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

export default function CollectionEditor({ initialId, kind, portfolio, rows, onChange, onBusy }) {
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
    return <ExperienceEditor {...{initialId, portfolio, rows, onChange, onBusy}} />;
  }

  if (kind === "skillCategories") {
    return <Records title="Keahlian" rows={rows} fields={[
      {name:"title",label:"Kategori"},{name:"title_en",label:"Kategori (English)"},
      {name:"description",label:"Ringkasan",multiline:true},{name:"description_en",label:"Ringkasan (English)",multiline:true},
      {name:"application",label:"Contoh penerapan",multiline:true},{name:"application_en",label:"Contoh penerapan (English)",multiline:true}
    ]} onChange={onChange} create={()=>({id:crypto.randomUUID(),title:"",items:[],visible:true})}>
      {(row,update)=>{
        function change(key,value){update({...row,[key]:value});}
        function links(key,title,records){
          const ids=row[key] || [];
          return <fieldset className="skill-relations"><legend>{title}</legend>
            {records.map(record=><label key={record.id}>
              <input type="checkbox" checked={ids.includes(record.id)}
                onChange={e=>change(key,e.target.checked?[...ids,record.id]:ids.filter(id=>id!==record.id))}/>
              {record.title || record.name}
            </label>)}
          </fieldset>;
        }
        return <>
          <div className="flex flex-wrap items-center gap-4">
            <label><input type="checkbox" checked={row.visible!==false} onChange={e=>change("visible",e.target.checked)}/> Tampil di server</label>
            <label> Warna indikator <input type="color" value={row.color || "#ef773f"} onChange={e=>change("color",e.target.value)}/></label>
          </div>
          {row.items.map((item,i)=>{
            function edit(patch){change("items",row.items.map((s,j)=>i===j?{...s,...patch}:s));}
            return <div className="cms-project-form-grid skill-row" key={i}>
              <Field label="Keahlian" value={item.name} onChange={name=>edit({name})}/>
              <label>Logo teknologi<select className="admin-input block w-full" value={item.logoId ?? ""} onChange={e=>edit({logoId:portfolio.techStack.find(t=>String(t.id)===e.target.value)?.id})}>
                <option value="">Otomatis sesuai nama</option>
                {portfolio.techStack.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
              </select></label>
              <Field label="Catatan" value={item.note} onChange={note=>edit({note})}/>
              <Field label="Catatan (English)" value={item.note_en} onChange={note_en=>edit({note_en})}/>
              <button className="admin-button" type="button" onClick={()=>change("items",row.items.filter((s,j)=>j!==i))}>Lepas keahlian</button>
            </div>;
          })}
          <button type="button" className="admin-button" onClick={()=>change("items",[...row.items,{name:""}])}>Tambah keahlian</button>
          {links("projectIds","Proyek terkait",portfolio.projects)}
          {links("certificateIds","Sertifikat terkait",portfolio.certifications)}
        </>;
      }}
    </Records>;
  }

  if (kind === "socialLinks") {
    return <Records title="Tautan sosial" rows={rows} fields={social} onChange={onChange}
      create={() => ({ id: crypto.randomUUID(), name: "", href: "" })} />;
  }

  return <Records title="Logo teknologi" rows={rows} fields={[name]} onChange={onChange}
    create={() => ({ id: crypto.randomUUID(), name: "", image: "" })}>
    {(row, update) => <ImageUpload label="Logo" value={row.image} onBusy={onBusy}
      onChange={(image) => update({ ...row, image })}
      onRemove={row.image ? () => update({ ...row, image: "" }) : null} />}
  </Records>;
}
