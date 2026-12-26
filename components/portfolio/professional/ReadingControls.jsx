"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import Image from "next/image";
import { FiChevronDown, FiCopy, FiMenu } from "react-icons/fi";
import { useReadingMotion,usePreviewMotion,useProjectScroll } from "./useReadingMotion";
import { useVisits } from "../studio/useVisits";
import { useReadingNavigation } from "./useReadingNavigation";

export function CopyEmail({email,lang}){
  const [message,setMessage]=useState("");
  const en=lang==="en";
  async function copy(){
    try{
      await navigator.clipboard.writeText(email);
      setMessage(en?"Email copied":"Email disalin");
    }catch{setMessage(email);}
  }
  return <button type="button" className="contact-copy" onClick={copy}>
    <FiCopy aria-hidden="true"/><span role="status">{message || (en?"Copy email":"Salin email")}</span>
  </button>;
}

// Native links stay functional when scripts are unavailable.
export function Disclosure({label,icon,children,className=""}){
  const panel=useRef(null);
  useEffect(()=>{
    const el=panel.current;
    function dismiss(event){
      if(!el.contains(event.target))el.open=false;
    }
    function escape(event){
      if(el.open && event.key==="Escape"){
        el.open=false;
        el.querySelector("summary").focus();
      }
    }
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("focusin",dismiss);
    document.addEventListener("keydown",escape);
    return ()=>{
      document.removeEventListener("pointerdown",dismiss);
      document.removeEventListener("focusin",dismiss);
      document.removeEventListener("keydown",escape);
    };
  },[]);
  // A visitor can open the native menu while the page is still hydrating.
  return <details suppressHydrationWarning ref={panel} className={"folio-disclosure "+className}>
    <summary>{icon}{label}<FiChevronDown/></summary>
    <div onClick={event=>{if(event.target.closest("a"))panel.current.open=false;}}>{children}</div>
  </details>;
}

export function SectionNavigation({items,home,lang,children}){
  const [active,setActive]=useState("");
  useEffect(()=>{
    if(home)return;
    const sections=items.map(({id})=>document.getElementById(id)).filter(Boolean);
    let frame;
    function measure(){
      frame=undefined;
      const line=window.innerHeight*.36;
      const last=sections.findLast(el=>el.getBoundingClientRect().top<=line);
      const bottom=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;
      // CV and contact can both be visible at the end of the page.
      const target=bottom && sections.find(el=>"#"+el.id===location.hash && el.getBoundingClientRect().top>=0);
      setActive((target || (bottom && sections.at(-1)) || last)?.id || "");
    }
    function schedule(){frame??=requestAnimationFrame(measure);}
    schedule();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    window.addEventListener("hashchange",schedule);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
      window.removeEventListener("hashchange",schedule);
    };
  },[home,items]);
  const links=items.map(({id,title})=><a key={id} href={home+"#"+id}
    aria-current={(home?id==="projects":id===active)?"location":undefined}>{title}</a>);
  return <>
    <nav aria-label={lang==="en"?"Sections":"Bagian"}>{links}<span className="section-indicator" aria-hidden="true"/></nav>
    {children}
    {!!links.length && <Disclosure label="Menu" icon={<FiMenu/>} className="pro-menu">{links}</Disclosure>}
  </>;
}

function previewChange(state,{index,loaded,hasImage}){
  if(loaded)return index===state.index && !state.ready?{...state,ready:true}:state;
  if(index===state.index)return state;
  // Rapid scrolling can skip several images before any of them decode.
  const last=state.ready?state.index:state.previous;
  return {index,previous:last===index?-1:last,ready:!hasImage || last===index};
}

function PreviewSheet({example,previous=false,onReady}){
  const [failed,setFailed]=useState(false);
  return <span className="preview-sheet" data-previous={previous} aria-hidden={previous || undefined}>
    {example.image && !failed?<Image src={example.image} alt={previous?"":example.alt || example.title} width={1100} height={720}
      style={example.position?{height:"100%",objectFit:"cover",objectPosition:example.position[0]+"% "+example.position[1]+"%"}:undefined}
      onLoad={onReady} onError={()=>{setFailed(true);onReady?.();}}
      sizes="(max-width:720px) 1px, (max-width:1200px) 46vw, 580px"/>:<strong className="preview-name">{example.title}</strong>}
  </span>;
}

export function WithPreview({examples,children,projects=false}){
  const imageIndex=examples.findIndex(example=>example?.image);
  const first=projects && imageIndex<0?-1:0;
  const [{index,previous,ready},dispatch]=useReducer(previewChange,{index:first,previous:-1,ready:true});
  function select(next){dispatch({index:next,hasImage:!!examples[next]?.image});}
  const scope=useRef(null);
  const keyboard=useRef(false);
  const restored=useRef(null);
  useProjectScroll(scope,projects ? examples.length : 0,next=>{
    if(keyboard.current || (restored.current!==null && Math.abs(scrollY-restored.current)<2))return;
    restored.current=null;
    select(next);
  });
  usePreviewMotion(scope,index,previous);
  const active=imageIndex<0?null:examples[index];
  const outgoing=examples[previous];
  function show(event){
    const item=event.target.closest("[data-example]");
    if(!item)return;
    if(!projects){
      if(event.type==="toggle" && item.open)select(Number(item.dataset.example));
      else if(event.type==="toggle" && !scope.current.querySelector(".pro-skill[open]"))select(-1);
      return;
    }
    if(event.type==="focus"){
      keyboard.current=item.matches(":focus-visible");
      if(item.matches(":target") || item.hasAttribute("data-returning"))restored.current=scrollY;
    }
    if(event.type==="pointermove" && (event.pointerType!=="mouse" || keyboard.current || (!event.movementX && !event.movementY)))return;
    select(Number(item.dataset.example));
  }
  return <div className="pro-columns" ref={scope} data-visual={!!active}>
    <div className="pro-entries" onPointerMove={show} onFocus={show} onClick={show}
      onBlur={()=>{keyboard.current=false;}} onToggleCapture={show}>{children}</div>
    {active && <a className="pro-preview" href={active.href}>
      <span className="preview-frame" aria-hidden="true" data-pending={!ready}>
        {outgoing && outgoing.image!==active.image && <PreviewSheet key={previous} example={outgoing} previous/>}
        <PreviewSheet key={index} example={active} onReady={()=>dispatch({index,loaded:true})}/>
        {!ready && <strong className="preview-name preview-loading">{active.title}</strong>}
      </span>
      <span className="preview-caption"><span>{active.title}</span>{projects && <small>{index+1} / {examples.length}</small>}</span>
      {projects && <span aria-hidden="true" className="project-meter" style={{transform:"scaleX("+((index+1)/examples.length)+")"}}/>}
    </a>}
  </div>;
}

export function ReadingPage({project,children,preview,focused}){
  const scope=useRef(null);
  useReadingNavigation(scope,project?.slug,preview);
  useReadingMotion(scope,project?.slug);
  const track=useVisits(preview,project?"portofolio":"home",project?"detail":"",{project},false);
  return <div ref={scope} className="folio pro" data-focused={focused || undefined}
    onClick={event=>track(event,event.target.closest("[data-focus-id]")?.dataset.focusId)}>{children}</div>;
}
