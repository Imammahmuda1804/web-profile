import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";
import Image from "next/image";
import { getLocalizedData } from "@/data/translations";
import { validateProject } from "@/lib/portfolioDocument.mjs";
import { normalizeProjects, imageOf } from "@/lib/projectModel.mjs";
import { presentationFrames } from "@/lib/studioTour.mjs";
import ProjectFile from "../portfolio/studio/ProjectFile";

function Slides({project}){
  const [index,select]=useState(0);
  const frames=presentationFrames(project);
  const frame=frames[index];
  if(!frame)return <p>Tanpa gambar, proyektor menampilkan judul proyek.</p>;
  return <figure>
    <Image unoptimized src={imageOf(frame)} alt={frame.alt || project.title} width={1080} height={640}
      className="w-full max-h-[50dvh] object-contain"/>
    <figcaption className="mt-4 flex flex-wrap gap-3 items-center justify-center">
      <button type="button" className="underline" disabled={!index} onClick={()=>select(index-1)}>Sebelumnya</button>
      <span aria-live="polite">{index+1} / {frames.length}</span>
      <button type="button" className="underline" disabled={index+1===frames.length} onClick={()=>select(index+1)}>Berikutnya</button>
      <p className="basis-full text-center">{frame.label || frame.alt || frame.description || project.title}</p>
    </figcaption>
  </figure>;
}

export default function ProjectPreview({record,close,positions}){
  const dialog=useRef(null);
  const [lang,setLang]=useState("id");
  const [focus,setFocus]=useState("");
  const [view,setView]=useState("professional");
  useLayoutEffect(()=>{
    const node=dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  const parsed=validateProject(record);
  const local=parsed.success && getLocalizedData({projects:[parsed.data]},lang);
  const project=local && normalizeProjects(local.projects,[],lang)[0];
  const issue=parsed.error?.issues[0];
  function click(event){
    if(event.target===dialog.current)return close();
    const hash=event.target.closest("a")?.getAttribute("href");
    if(hash?.startsWith("#")){
      event.preventDefault();
      document.getElementById(hash.slice(1))?.scrollIntoView({block:"start"});
    }
  }
  return createPortal(<div className="world" style={{display:"contents"}}>
    <dialog className="world-dialog" data-case="true" ref={dialog} aria-labelledby="preview-heading"
      onCancel={e=>{e.preventDefault();close();}} onClick={click}>
      <div className="world-file">
        <header>
          <h2 id="preview-heading">Pratinjau proyek</h2>
          <button type="button" onClick={close} aria-label="Tutup pratinjau"><FiX/></button>
        </header>
        {issue?<p role="alert">{issue.path[0]==="title"?"Isi judul proyek untuk melihat pratinjau.":"Periksa "+issue.path.join(".")+" sebelum melihat pratinjau. "+issue.message}</p>:<>
          <div className="world-filter">
            <label>Tampilan<select value={view} onChange={e=>setView(e.target.value)}>
              <option value="professional">Profesional</option><option value="studio">Studio 3D</option><option value="slides">Proyektor</option>
            </select></label>
            <label>Bahasa<select value={lang} onChange={e=>setLang(e.target.value)}>
              <option value="id">Indonesia</option><option value="en">English</option>
            </select></label>
            {view!=="slides" && <label>Fokus pekerjaan<select value={focus} onChange={e=>setFocus(e.target.value)}>
              <option value="">Semua posisi</option>
              {Object.entries(positions).map(([id,label])=><option key={id} value={id}>{label}</option>)}
            </select></label>}
          </div>
          <div lang={lang}>{view!=="slides"
            ? <ProjectFile key={lang+focus+view} project={project} lang={lang} focus={focus} roleId={focus} roleTitle={positions[focus]} professional={view==="professional"} preview/>
            : <Slides key={lang} project={project}/>}</div>
        </>}
      </div>
    </dialog>
  </div>,document.body);
}
