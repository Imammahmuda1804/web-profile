"use client";

import {useState,useEffect} from "react";
import Studio from "@/components/portfolio/studio/Studio";

export default function StudioPreview() {
  const [draft,setDraft]=useState(null);
  const [lang,setLang]=useState("id");
  useEffect(()=>{
    if(window.parent===window) return;
    function receive(event) {
      if(event.origin===location.origin && event.source===window.parent && event.data?.type==="studio-draft") setDraft(event.data);
    }
    window.addEventListener("message",receive);
    window.parent.postMessage({type:"studio-ready"},location.origin);
    return ()=>window.removeEventListener("message",receive);
  },[]);
  if(!draft) return <p>Menunggu draf dari editor studio…</p>;
  return <Studio preview lang={lang} initialStop={draft.id} data={draft.portfolio}
    onExit={()=>window.parent.postMessage({type:"studio-close"},location.origin)}
    onLanguage={()=>setLang(lang==="en"?"id":"en")}/>;
}
