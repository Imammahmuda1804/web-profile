"use client";

import {useEffect,useMemo,useRef,useState} from "react";
import {validatePortfolio} from "@/lib/portfolioDocument.mjs";
import {projectSlug} from "@/lib/portfolioRoutes.mjs";
import {visibleCvs} from "@/lib/cv.mjs";

function Screen({portfolio,close}){
  const dialog=useRef(null);
  const frame=useRef(null);
  const [width,setWidth]=useState(1280);
  const [lang,setLang]=useState("id");
  const [focus,setFocus]=useState("");
  const [project,setProject]=useState("");
  const [hash,setHash]=useState("");
  const [ready,setReady]=useState(false);
  const parsed=useMemo(()=>validatePortfolio(portfolio),[portfolio]);
  const issue=parsed.error?.issues[0];
  useEffect(()=>{
    const node=dialog.current;
    node.showModal();
    function receive(event){
      if(event.source!==frame.current?.contentWindow || event.origin!==location.origin)return;
      if(event.data?.type==="reading-ready")setReady(true);
      if(event.data?.type==="reading-open"){
        setFocus(event.data.focus);
        setProject(event.data.project);
        setHash(event.data.hash);
        setLang(event.data.lang);
      }
    }
    window.addEventListener("message",receive);
    return ()=>{window.removeEventListener("message",receive);node.close();};
  },[]);
  useEffect(()=>{
    if(ready && parsed.success)frame.current.contentWindow.postMessage({
      type:"reading-draft",portfolio:parsed.data,lang,focus,project,hash
    },location.origin);
  },[ready,parsed,lang,focus,project,hash]);
  return <dialog className="reading-check" ref={dialog} aria-label="Pratinjau profesional" onCancel={close}>
    <div className="reading-check-options">
      <label>Layar<select value={width} onChange={e=>setWidth(Number(e.target.value))}>
        <option value={1280}>Desktop 1280</option><option value={768}>Tablet 768</option><option value={390}>Ponsel 390</option>
      </select></label>
      <label>Bahasa<select value={lang} onChange={e=>setLang(e.target.value)}>
        <option value="id">Indonesia</option><option value="en">English</option>
      </select></label>
      <label>Fokus<select value={focus} onChange={e=>{setFocus(e.target.value);setHash("");}}>
        <option value="">Semua posisi</option>
        {visibleCvs(portfolio.profile).map(row=><option key={row.id} value={row.id}>{row.label}</option>)}
      </select></label>
      <label>Halaman<select value={project} onChange={e=>{setProject(e.target.value);setHash("");}}>
        <option value="">Profil</option>
        {portfolio.projects.map(p=><option value={projectSlug(p)} key={p.slug}>{p.title}{p.draft?" (draf)":""}</option>)}
      </select></label>
      <button type="button" className="admin-button" onClick={close}>Tutup pratinjau</button>
    </div>
    {issue?<p role="alert">Periksa {issue.path.join(".")} · {issue.message}</p>:<>
      <p>Termasuk proyek draf. Perubahan belum dipublikasikan dan kunjungan tidak dihitung.</p>
      <div className="reading-screen"><iframe ref={frame} width={width} title="Draf halaman profesional"
        src="/admin/professional-preview" style={{width,maxWidth:"none"}}/></div>
    </>}
  </dialog>;
}

export default function ProfessionalPreview({portfolio}){
  const [open,setOpen]=useState(false);
  return <>
    <button type="button" className="admin-button" onClick={()=>setOpen(true)}>Pratinjau profesional</button>
    {open && <Screen portfolio={portfolio} close={()=>setOpen(false)}/>}
  </>;
}
