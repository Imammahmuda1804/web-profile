import { useState } from "react";
import { FiArrowUp, FiArrowDown, FiPlus } from "react-icons/fi";
import { blockLabels, blockContent, blockOrder, hasBlockContent, sectionId, sectionKey, defaultPriorities } from "@/lib/projectBlocks.mjs";
import { sectionTypes } from "@/lib/projectModel.mjs";
import { Field, RecordFields } from "./EditorFields";
import ProjectMediaFields from "./ProjectMediaFields";
import ProjectAttachments from "./ProjectAttachments";
import { ProcessTimeline, SystemDiagrams } from "./ProjectDesign";
import SectionFields from "./ProjectSections";

const views={both:"Keduanya",professional:"Profesional",studio:"Studio 3D",hidden:"Tersembunyi"};
const modes={auto:"Otomatis",open:"Terbuka",closed:"Terlipat"};

function Content({block,project,update,onBusy,positions}){
  const {key}=block,study=project.caseStudy || {};
  const updateStudy=patch=>update({...project,caseStudy:{...study,...patch}});
  if(key.startsWith("section:")){
    const sections=project.sections;
    const index=sections.findIndex((s,i)=>sectionKey(s,i)===key);
    return <SectionFields section={sections[index]} positions={positions} onBusy={onBusy}
      change={value=>update({...project,sections:sections.map((s,i)=>index===i?value:s)})}/>;
  }
  if(key==="media" || key==="metrics")return <ProjectMediaFields field={key} {...{project,update,onBusy}}/>;
  if(key==="files")return <ProjectAttachments items={project.attachments} onBusy={onBusy} onChange={attachments=>update({...project,attachments})}/>;
  if(key==="timeline")return <ProcessTimeline {...{project,update}}/>;
  if(key==="design")return <SystemDiagrams diagrams={study.diagrams || []} onBusy={onBusy} onChange={diagrams=>updateStudy({diagrams})}/>;
  if(key==="tools")return <Field label="Teknologi, satu per baris" multiline
    value={(project.tags || project.techBadges || project.techIcons || []).join("\n")}
    onChange={value=>update({...project,tags:value.split("\n")})}/>;
  const field=key==="contribution"?"role":key;
  const source=key==="description"?project:study;
  return <div className="cms-project-form-grid">
    <RecordFields record={source} fields={[
      {name:field,label:blockLabels[key][0],multiline:true},
      {name:field+"_en",label:blockLabels[key][1]+" (English)",multiline:true},
    ]} onChange={key==="description"?update:updateStudy}/>
  </div>;
}

function BlockOptions({block,change,section,positions}){
  const targets=block.roles ?? defaultPriorities(block.key,section);
  return <div className="cms-project-group-body">
    <div className="cms-project-form-grid">
      {!section && <RecordFields record={block} onChange={change} fields={[
        {name:"title",label:"Judul khusus",hint:"Kosongkan untuk memakai “"+blockLabels[block.key][0]+"”."},
        {name:"title_en",label:"Judul khusus (English)"},
      ]}/>}
      <label>Tampilkan di
        <select className="admin-input w-full" value={block.view || "both"} onChange={e=>change({...block,view:e.target.value})}>
          {Object.entries(views).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label>Saat dibuka
        <select className="admin-input w-full" value={block.mode || "auto"} onChange={e=>change({...block,mode:e.target.value})}>
          {Object.entries(modes).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </select>
      </label>
    </div>
    <fieldset className="cms-project-categories">
      <legend>Dahulukan blok ini untuk posisi</legend>
      {Object.entries(positions).map(([id,name])=><label key={id}>
        <input type="checkbox" checked={targets.includes(id)}
          onChange={e=>change({...block,roles:e.target.checked?[...targets,id]:targets.filter(r=>r!==id)})}/>{name}
      </label>)}
    </fieldset>
    {block.view && block.view!=="both" && <p>Visibilitas berlaku pada detail proyek. Sampul kartu dan proyektor diatur terpisah di galeri. Gunakan draf untuk materi privat.</p>}
    {block.roles && <button type="button" className="cms-inline-link" onClick={()=>change({...block,roles:undefined})}>Kembali ke prioritas otomatis</button>}
  </div>;
}

export default function ProjectBlocksEditor({project,update,onBusy,positions}){
  const [kind,setKind]=useState("details");
  const content=blockContent(project);
  const blocks=blockOrder(project).filter(b=>hasBlockContent(b.key,content[b.key]) ||
    project.blocks?.some(row=>row.key===b.key) || (b.key==="media" && project.media?.length));
  const options=Object.keys(blockLabels).filter(key=>!blocks.some(b=>b.key===key));
  function move(index,by){
    const rows=[...blocks];
    rows.splice(index+by,0,...rows.splice(index,1));
    update({...project,blocks:rows});
  }
  function add(){
    let sections=project.sections || [],key=kind;
    if(!Object.hasOwn(sectionTypes,kind) && !options.includes(kind))return;
    if(Object.hasOwn(sectionTypes,kind)){
      const section={uid:crypto.randomUUID(),kind,title:"",rows:[]};
      key=sectionKey(section);
      sections=[...sections,section];
    }
    update({...project,sections,blocks:[...blocks,{key}]});
    setKind("details");
    requestAnimationFrame(()=>{
      const row=document.getElementById("edit-"+key);
      if(row){row.open=true;row.querySelector("summary").focus();row.scrollIntoView({block:"center"});}
    });
  }
  function remove(key){
    const sections=(project.sections || []).map((s,i)=>({...s,uid:sectionId(s,i)}));
    update({...project,blocks:blocks.filter(b=>b.key!==key),sections:sections.filter(s=>sectionKey(s)!==key)});
  }
  return <section className="cms-block-editor" aria-label="Susunan konten">
    <h3>Susunan konten</h3>
    <p>Letakkan galeri otomatis di urutan pertama untuk menampilkannya di samping judul. Blok kosong tidak tampil.</p>
    <p>Untuk setiap posisi, blok pilihan pertama muncul setelah galeri. Rincian lain bisa dibuka sesuai kebutuhan.</p>
    {blocks.map((block,i)=>{
      const key=block.key,custom=key.startsWith("section:");
      const section=custom?content[key]:null;
      const title=custom?(section.title || sectionTypes[section.kind]):(block.title || blockLabels[key][0]);
      const change=next=>update({...project,blocks:blocks.map(b=>b===block?next:b)});
      return <div className="cms-block" key={key}>
        <details id={"edit-"+key}>
          <summary><span>{i+1}. {title}</span>
            <small>{views[block.view || "both"]} · {modes[block.mode || "auto"]}</small>
          </summary>
          <div className="cms-block-body">
            <BlockOptions {...{block,change,section,positions}}/>
            <Content {...{block,project,onBusy,positions}} update={next=>update({...next,blocks})}/>
            {custom && <button type="button" className="admin-button cms-danger" onClick={()=>{if(window.confirm("Hapus blok ini beserta isinya dari draf?"))remove(key);}}>Hapus blok dan isinya</button>}
          </div>
        </details>
        <div className="cms-move-block">
          {[-1,1].map(step=><button type="button" key={step} className="admin-button" disabled={!blocks[i+step]}
            aria-label={(step===1?"Turunkan ":"Naikkan ")+title} onClick={()=>move(i,step)}>
            {step===1?<FiArrowDown/>:<FiArrowUp/>}
          </button>)}
        </div>
      </div>;
    })}
    <div className="cms-add-block">
      <select aria-label="Jenis blok baru" className="admin-input" value={kind} onChange={e=>setKind(e.target.value)}>
        <optgroup label="Dapat ditambahkan berkali-kali">
          {Object.entries(sectionTypes).map(([id,name])=><option key={id} value={id}>{name}</option>)}
        </optgroup>
        {!!options.length && <optgroup label="Bagian proyek">
          {options.map(id=><option key={id} value={id}>{blockLabels[id][0]}</option>)}
        </optgroup>}
      </select>
      <button type="button" className="admin-button" disabled={Object.hasOwn(sectionTypes,kind) && project.sections?.length>=40}
        onClick={add}><FiPlus/>Tambah blok</button>
    </div>
  </section>;
}
