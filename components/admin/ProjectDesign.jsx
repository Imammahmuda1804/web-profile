import { timelineRows } from "@/lib/projectModel.mjs";
import { RecordFields } from "./EditorFields";
import ProjectListControls from "./ProjectListControls";

function replace(items,index,value){
  return items.map((item,i)=>i===index?value:item);
}

export function ProcessTimeline({project,update}){
  const steps=timelineRows(project);
  function setSteps(rows){
    const lines=lang=>rows.map(row=>row[lang]).join("\n");
    update({...project,processSteps:lines("id"),processSteps_en:lines("en")});
  }
  return <details className="cms-project-group">
    <summary>Linimasa proses ({steps.length})</summary>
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
  </details>;
}

function pair(name,label,multiline=false){
  return [{name,label,multiline},{name:name+"_en",label:label+" (English)",multiline}];
}
function Diagram({diagram,update}){
  const {edges=[],type="sequence"}=diagram;
  const erd=type==="erd";
  const change=next=>update({...diagram,edges:next});
  return <>
    <label>Jenis diagram
      <select className="admin-input w-full" value={type} onChange={e=>update({...diagram,type:e.target.value})}>
        <option value="sequence">UML · Diagram urutan</option>
        <option value="erd">ERD · Relasi tabel</option>
      </select>
    </label>
    <div className="cms-project-form-grid">
      <RecordFields record={diagram} onChange={update}
        fields={[...pair("label","Judul diagram"),...pair("description","Cara membaca",true),...pair("source","Sumber")]}/>
    </div>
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
  </>;
}

export function SystemDiagrams({diagrams,onChange}){
  return <details className="cms-project-group">
    <summary>Diagram UML dan ERD ({diagrams.length})</summary>
    <div className="cms-project-group-body">
      <p>Setiap pesan atau relasi menjadi satu baris diagram di kedua tampilan. Gunakan nama tabel dan komponen yang konsisten. Untuk diagram berbentuk gambar, gunakan menu Bukti dan alur interaktif.</p>
      {diagrams.map((diagram,index)=><details key={index} className="cms-project-item">
        <summary>{index+1}. {diagram.label || "Diagram baru"}</summary>
        <Diagram diagram={diagram} update={next=>onChange(replace(diagrams,index,next))}/>
        <ProjectListControls items={diagrams} index={index} name="diagram" onChange={onChange}/>
      </details>)}
      <button type="button" className="admin-button" disabled={diagrams.length>=200}
        onClick={()=>onChange([...diagrams,{type:"sequence",label:"",edges:[]}])}>Tambah diagram</button>
    </div>
  </details>;
}
