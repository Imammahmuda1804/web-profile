import { timelineRows } from "@/lib/projectModel.mjs";
import { RecordFields } from "./EditorFields";
import ProjectListControls from "./ProjectListControls";
import ImageUpload from "./ImageUpload";

function replace(items,index,value){
  return items.map((item,i)=>i===index?value:item);
}

export function ProcessTimeline({project,update}){
  const steps=timelineRows(project);
  function setSteps(rows){
    const lines=lang=>rows.map(row=>row[lang]).join("\n");
    update({...project,processSteps:lines("id"),processSteps_en:lines("en")});
  }
  return <>
    <div className="cms-project-group-body">
      <p>Susun tahapan sesuai urutan pengerjaan. Kedua bahasa akan berpindah bersama. Hapus semua tahapan untuk menyembunyikan linimasa.</p>
      {steps.map((step,index)=><fieldset className="cms-project-item" key={index}>
        <legend>Tahap {index+1}</legend>
        <div className="cms-project-form-grid"><RecordFields record={step}
          fields={[{name:"id",label:"Kegiatan"},{name:"en",label:"Kegiatan (English)"}]}
          onChange={row=>setSteps(replace(steps,index,row))}/></div>
        <ProjectListControls name="tahap" items={steps} index={index} onChange={setSteps}/>
      </fieldset>)}
      <button type="button" className="admin-button" onClick={()=>setSteps([...steps,{id:"",en:""}])}>Tambah tahap</button>
    </div>
  </>;
}

function pair(name,label,multiline=false){
  return [{name,label,multiline},{name:name+"_en",label:label+" (English)",multiline}];
}
function Diagram({diagram,update,onBusy}){
  const {edges=[],type="sequence"}=diagram;
  const erd=type==="erd";
  const change=next=>update({...diagram,edges:next});
  return <>
    <label>Jenis diagram
      <select className="admin-input w-full" value={type} onChange={e=>update({...diagram,type:e.target.value})}>
        <option value="image">Gambar asli</option>
        <option value="sequence">Ringkasan alur pesan</option>
        <option value="erd">Ringkasan relasi tabel</option>
      </select>
    </label>
    <div className="cms-project-form-grid">
      <RecordFields record={diagram} onChange={update}
        fields={[...pair("label","Judul diagram"),...pair("description","Cara membaca",true),...pair("source","Sumber")]}/>
    </div>
    {type==="image"?<div className="cms-project-form-grid">
      {["image","image_en"].map(key=><ImageUpload key={key}
        label={key==="image"?"Gambar diagram":"Versi Inggris (opsional)"} value={diagram[key]}
        onBusy={onBusy} onChange={url=>update({...diagram,[key]:url})}
        onRemove={diagram[key]?()=>update({...diagram,[key]:""}):undefined}/>)}
    </div>:<>
    {edges.map((edge,i)=>{
      const edit=value=>change(replace(edges,i,value));
      return <fieldset key={i} className="cms-project-item">
        <legend>{erd?"Relasi":"Pesan"} {i+1}</legend>
        <div className="cms-project-form-grid"><RecordFields record={edge} onChange={edit}
          fields={[{name:"from",label:erd?"Tabel asal":"Pengirim"},{name:"to",label:erd?"Tabel tujuan":"Penerima"},
            ...pair("message",erd?"Pasangan kolom":"Pesan")]}/></div>
        {erd?<label>Kardinalitas
          <select className="admin-input" value={edge.cardinality || ""} onChange={e=>edit({...edge,cardinality:e.target.value || undefined})}>
            <option value="">Tanpa label</option>
            {["1:1","1:N","N:1","N:N"].map(v=><option key={v}>{v}</option>)}
          </select>
        </label>:<label><input type="checkbox" checked={!!edge.reply} onChange={e=>edit({...edge,reply:e.target.checked})}/> Pesan balasan</label>}
        <ProjectListControls name={erd?"relasi":"pesan"} items={edges} index={i} onChange={change}/>
      </fieldset>;
    })}
    <button type="button" className="admin-button" disabled={edges.length>=60}
      onClick={()=>change([...edges,{from:"",to:"",message:""}])}>{erd?"Tambah relasi":"Tambah pesan"}</button>
    </>}
  </>;
}

export function SystemDiagrams({diagrams,onChange,onBusy}){
  return <>
    <div className="cms-project-group-body">
      <p>Unggah gambar asli agar pengunjung bisa memperbesar diagram. Cantumkan nomor gambar dan halaman di kolom Sumber. Jika hanya ada data teks, pilih bentuk ringkasan.</p>
      {diagrams.map((diagram,index)=><details key={index} className="cms-project-item">
        <summary>{index+1}. {diagram.label || "Diagram baru"}</summary>
        <Diagram diagram={diagram} onBusy={onBusy} update={next=>onChange(replace(diagrams,index,next))}/>
        <ProjectListControls items={diagrams} index={index} name="diagram" onChange={onChange}/>
      </details>)}
      <button type="button" className="admin-button" disabled={diagrams.length>=200}
        onClick={()=>onChange([...diagrams,{type:"image",label:""}])}>Tambah diagram</button>
    </div>
  </>;
}
