"use client";

import {useEffect,useState} from "react";
import Professional from "@/components/portfolio/professional/Professional";

export default function DraftReading(){
  const [draft,setDraft]=useState(null);
  useEffect(()=>{
    if(window===window.parent)return;
    function receive(event){
      if(event.origin!==location.origin || event.source!==window.parent || event.data?.type!=="reading-draft")return;
      history.replaceState(history.state,"",location.pathname+(event.data.hash || ""));
      setDraft(event.data);
      window.scrollTo({top:0,behavior:"instant"});
    }
    window.addEventListener("message",receive);
    window.parent.postMessage({type:"reading-ready"},location.origin);
    return ()=>window.removeEventListener("message",receive);
  },[]);
  if(!draft)return <p>Menunggu data dari editor…</p>;
  const {portfolio,lang,project,focus,hash}=draft;
  function navigate(event){
    const link=event.target.closest("a");
    if(!link || link.getAttribute("href")?.startsWith("#"))return;
    event.preventDefault();
    const url=new URL(link.href);
    if(url.origin!==location.origin || url.searchParams.get("view")!=="professional")return;
    window.parent.postMessage({type:"reading-open",hash:url.hash,lang:url.pathname.startsWith("/en")?"en":"id",
      focus:url.searchParams.get("focus") || "",project:url.pathname.split("/projects/")[1] || ""},location.origin);
  }
  return <div lang={lang} onClickCapture={navigate}>
    <Professional key={JSON.stringify([lang,project,focus,hash])} data={portfolio} lang={lang} focus={focus} initialProject={project} preview/>
  </div>;
}
