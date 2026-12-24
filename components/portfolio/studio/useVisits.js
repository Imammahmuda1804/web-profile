import { useEffect, useEffectEvent, useRef } from "react";

function send(target,action,slug) {
  if(navigator.doNotTrack==="1" || navigator.globalPrivacyControl)return;
  fetch("/api/studio/visits",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({target,action,slug}),keepalive:true}).catch(()=>{});
}

export function useVisits(preview,id,panel,item,guiding) {
  const last=useRef({});
  const project=item.project?.slug;
  const detail=(panel==="detail" || panel==="direct") && project;
  useEffect(()=>{
    if(preview)return;
    if(last.current.id!==id && id!=="home")send(id,guiding?"tour":undefined);
    if(detail && last.current.detail!==detail)send(id,undefined,detail);
    last.current={id,detail};
  },[preview,id,detail,guiding]);
  const exit=useEffectEvent(()=>send(id,"exit"));
  useEffect(()=>{
    if(preview)return;
    const leaving=()=>exit();
    window.addEventListener("pagehide",leaving);
    return ()=>window.removeEventListener("pagehide",leaving);
  },[preview]);
  return function track(event,role){
    if(preview)return;
    if(role!=null)return send(id,"focus",String(role));
    const control=event.target.closest("a,button");
    if(!control)return;
    const href=control.getAttribute("href");
    if(control.hasAttribute("download") && control.dataset.role)send(id,"download",control.dataset.role);
    else if(control.matches(".contact-copy"))send(id,"copy");
    else if(href?.startsWith("mailto:"))send(id,"email");
    else if(href && /^https?:\/\/(?:[\w-]+\.)?linkedin\.com\//i.test(href))send(id,"linkedin");
    else if(project && control.closest(".demo-heading"))send(id,"simulation",project);
    else if(project && href){
      if(href===item.project.links.repo || href===item.project.links.backend)send(id,"github",project);
      else if(href==="#case-demo")send(id,"simulation",project);
      else if(href===item.project.links.demo || control.matches(".editorial-arrow-link"))send(id,"site",project);
    }
  };
}
