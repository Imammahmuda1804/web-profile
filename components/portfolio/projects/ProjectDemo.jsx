"use client";

import Image from "next/image";
import { useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import SectionTitle from "@/components/portfolio/SectionTitle";

function Screen({item,lang}){
  const [ratio,setRatio]=useState(null);
  const [failed,setFailed]=useState(false);
  const [left,top,w,h]=item.highlight || [];
  const en=lang==="en";
  return <div className="ranah-screen-layer" data-active="true">
    {failed?<p>{en?"Preview unavailable":"Pratinjau belum tersedia"}</p>:
      <div className="ranah-screen-capture" style={{"--ratio":ratio || 1.6}}>
        <Image src={item.src} alt={item.alt || item.label || ""} fill sizes="(max-width: 760px) 92vw, 74vw"
          onLoad={({currentTarget:img})=>setRatio(img.naturalWidth/img.naturalHeight)}
          onError={()=>setFailed(true)} style={{objectFit:"contain"}} />
        {ratio && w && h && <span className="ranah-screen-highlight" aria-hidden="true"
          style={{left:left+"%",top:top+"%",width:w+"%",height:h+"%"}}/>}
      </div>}
    <a className="ranah-screen-link" href={item.src} target="_blank" rel="noreferrer">
      {en?"Enlarge screenshot":"Perbesar tangkapan layar"}<FiArrowUpRight aria-hidden="true"/>
    </a>
  </div>;
}

export default function ProjectDemo({screens,title,lang}){
  const [selected,select]=useState(0);
  const active=Math.min(selected,screens.length-1);
  const current=screens[active];
  const en=lang==="en";
  if(!current)return null;
  return <section id="ranah-demo" className="ranah-demo" aria-labelledby="project-demo-title">
    <div className="ranah-demo-head">
      <SectionTitle id="project-demo-title" reveal>{en?"Explore ":"Jelajahi "}{title}</SectionTitle>
    </div>
    <div className="ranah-desk">
      <div className="ranah-desk-controls" role="group" aria-label={en?"Product screens":"Layar aplikasi"}>
        {screens.map((item,i)=><button type="button" key={i} aria-pressed={i===active} onClick={()=>select(i)}>
          {item.label || item.alt || (en?"Screen ":"Layar ")+(i+1)}
        </button>)}
      </div>
      {current.description && <p className="ranah-screen-note" aria-live="polite">{current.description}</p>}
      <div className="ranah-screen"><Screen key={current.src} item={current} lang={lang}/></div>
    </div>
  </section>;
}
