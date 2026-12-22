import { projectFocus, sectionTypes } from "@/lib/projectModel.mjs";
import ImageUpload from "./ImageUpload";
import { RecordFields } from "./EditorFields";
import ProjectListControls from "./ProjectListControls";

function bilingual(name,label,multiline=false){
  return [{name,label,multiline},{name:name+"_en",label:label+" (English)",multiline}];
}

function SectionFields({section,change,onBusy}){
  const {kind,rows=[]}=section;
  const flow=kind==="flow";
  const setRows=rows=>change({...section,rows});
  return <div className="cms-project-group-body">
    <div className="cms-project-form-grid">
      <label>Jenis bagian
        <select className="admin-input w-full" value={kind}
          onChange={e=>change({...section,kind:e.target.value})}>
          {Object.entries(sectionTypes).map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <label>Fokus pekerjaan
        <select className="admin-input w-full" value={section.focus || ""}
          onChange={e=>change({...section,focus:e.target.value,preferred:false})}>
          <option value="">Semua posisi</option>
          {Object.entries(projectFocus).map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </div>
    {section.focus && <label><input type="checkbox" checked={!!section.preferred}
      onChange={e=>change({...section,preferred:e.target.checked})}/> Utamakan proyek ini jika urutan di menu CV belum ditentukan</label>}
    <div className="cms-project-form-grid">
      <RecordFields record={section} onChange={change} fields={[
        ...bilingual("title","Judul bagian"),
        ...bilingual("body","Penjelasan",true),
        ...(section.focus || section.summary || section.summary_en ? bilingual("summary","Ringkasan untuk posisi ini",true):[]),
      ]}/>
    </div>
    <p>{flow?"Setiap tahap menjadi tombol yang bisa dipilih di halaman proyek.":kind==="sample"
      ?"Isi contoh pekerjaan dengan pasangan label dan nilai. Contoh ini juga bisa muncul di monitor studio saat posisi terkait dipilih."
      :"Tambahkan rincian jika perlu. Misalnya, gunakan “Skenario uji” sebagai label dan “48” sebagai nilai."}</p>
    {rows.map((row,index)=><fieldset className="cms-project-item" key={index}>
      <legend>{flow?"Tahap ":"Baris "}{index+1}</legend>
      <div className="cms-project-form-grid">
        <RecordFields record={row} onChange={next=>setRows(rows.map((r,i)=>index===i?next:r))}
          fields={[...bilingual("label",flow?"Nama tahap":"Label"),...bilingual("value",flow?"Penjelasan tahap":"Nilai",flow)]}/>
      </div>
      <ProjectListControls name={flow?"tahap":"baris"} items={rows} index={index} onChange={setRows}/>
    </fieldset>)}
    <button className="admin-button" type="button" disabled={rows.length>=50}
      onClick={()=>setRows([...rows,{label:"",value:""}])}>{flow?"Tambah tahap":"Tambah baris"}</button>
    <div className="cms-project-form-grid">
      {["image","image_en"].map(key=><ImageUpload key={key} label={key==="image"?"Gambar atau diagram":"Gambar atau diagram (English)"}
        value={section[key]} onBusy={onBusy} onChange={value=>change({...section,[key]:value})}
        onRemove={section[key]?()=>change({...section,[key]:""}):undefined}/>)}
      <RecordFields record={section} onChange={change} fields={bilingual("source","Sumber atau catatan gambar")}/>
    </div>
  </div>;
}

export default function ProjectSections({project,update,onBusy}){
  const sections=project.sections || [];
  const setSections=sections=>update({...project,sections});
  return <details className="cms-project-group">
    <summary>Bukti dan alur interaktif ({sections.length})</summary>
    <div className="cms-project-group-body">
      <p>Susun rincian di halaman proyek dan pilih bukti untuk setiap posisi. Jika daftar proyek di menu CV sudah diatur, tambahkan proyek ini ke daftar tersebut. Bagian tanpa judul atau isi akan disembunyikan.</p>
      {sections.map((section,index)=><details className="cms-project-item" key={index}>
        <summary>{index+1}. {section.title || sectionTypes[section.kind]}{section.focus && " · "+projectFocus[section.focus]}</summary>
        <SectionFields section={section} onBusy={onBusy} change={next=>setSections(sections.map((s,i)=>index===i?next:s))}/>
        <ProjectListControls items={sections} index={index} name="bagian" onChange={setSections}/>
      </details>)}
      <button className="admin-button" type="button" disabled={sections.length>=40}
        onClick={()=>setSections([...sections,{kind:"details",title:"",rows:[]}])}>Tambah bagian</button>
    </div>
  </details>;
}
