"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FiChevronDown, FiMenu } from "react-icons/fi";
import { useReadingMotion,usePreviewMotion } from "./useReadingMotion";
import { useVisits } from "../studio/useVisits";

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
    <nav aria-label={lang==="en"?"Sections":"Bagian"}>{links}</nav>
    {children}
    {!!links.length && <Disclosure label="Menu" icon={<FiMenu/>} className="pro-menu">{links}</Disclosure>}
  </>;
}

export function WithPreview({examples,children}){
  const first=examples.findIndex(example=>example?.image);
  const [index,select]=useState(first);
  const scope=useRef(null);
  usePreviewMotion(scope,index);
  const active=examples[index] || examples[first];
  function show(event){
    const item=event.target.closest("[data-example]");
    if(item && examples[item.dataset.example])select(Number(item.dataset.example));
  }
  return <div className="pro-columns" ref={scope} data-visual={first>=0}>
    <div onPointerOver={show} onFocus={show} onClick={show}>{children}</div>
    {first>=0 && active && <a className="pro-preview" href={active.href} aria-label={active.title}>
      {active.image?<Image key={active.image} src={active.image} alt={active.alt || active.title} width={1100} height={720}
        sizes="(max-width:720px) 1px, (max-width:1200px) 46vw, 580px"/>:<strong className="preview-name">{active.title}</strong>}
      <span className="preview-caption"><span>{active.title}</span><small>{examples.slice(0,index+1).filter(Boolean).length} / {examples.filter(Boolean).length}</small></span>
    </a>}
  </div>;
}

export function ReadingPage({project,children}){
  const scope=useRef(null);
  useReadingMotion(scope,project?.slug);
  const track=useVisits(false,project?"portofolio":"home",project?"detail":"",{project},false);
  return <div ref={scope} className="folio pro" onClick={event=>track(event,event.target.closest("[data-focus-id]")?.dataset.focusId)}>{children}</div>;
}
