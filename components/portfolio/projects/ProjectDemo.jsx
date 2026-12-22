"use client";

import Image from "next/image";
import { useState } from "react";
import { FiArrowUpRight, FiZoomIn, FiZoomOut } from "react-icons/fi";
import SectionTitle from "@/components/portfolio/SectionTitle";

// Highlights are percentages of the source image. Keep the crop within its edges.
function zoomTransform(left,top,w,h){
  if(!w || !h)return null;
  const scale=Math.min(4,94/Math.max(w,h));
  if(scale<=1)return null;
  const offset=center=>Math.max(100*(1-scale),Math.min(0,50-center*scale));
  return `translate(${offset(left+w/2)}%,${offset(top+h/2)}%) scale(${scale})`;
}

function Screen({item,lang}){
  const [ratio,setRatio]=useState(null);
  const [failed,setFailed]=useState(false);
  const [left,top,w,h]=item.highlight || [];
  const [zoomed,setZoomed]=useState(false);
  const focus=zoomTransform(left,top,w,h);
  const en=lang==="en";
  return <div className="ranah-screen-layer" data-active="true">
    {failed?<p>{en?"Preview unavailable":"Pratinjau belum tersedia"}</p>:
      <div className="ranah-screen-capture" style={{"--ratio":ratio || 1.6}}>
        <div className="ranah-screen-content" style={{transform:zoomed?focus:undefined}}>
          <Image src={item.src} alt={item.alt || item.label || ""} fill sizes="(max-width: 760px) 100vw, 75vw" unoptimized={!!focus}
            onLoad={({currentTarget:img})=>setRatio(img.naturalWidth/img.naturalHeight)}
            onError={()=>setFailed(true)} style={{objectFit:"contain"}} />
          {ratio && !!w && !!h && !zoomed && <span className="ranah-screen-highlight" aria-hidden="true"
            style={{left:left+"%",top:top+"%",width:w+"%",height:h+"%"}}/>}
        </div>
      </div>}
    <div className="ranah-screen-tools">
      {focus && !failed && <button className="ranah-screen-link" type="button" onClick={()=>setZoomed(!zoomed)}>
        {zoomed?<FiZoomOut aria-hidden="true"/>:<FiZoomIn aria-hidden="true"/>}
        {zoomed?(en?"Zoom out":"Perkecil"):(en?"Zoom in":"Perbesar detail")}
      </button>}
      <a className="ranah-screen-link" href={item.src} target="_blank" rel="noreferrer">
        {en?"Open image":"Buka gambar"}<FiArrowUpRight aria-hidden="true"/>
      </a>
    </div>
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
      <span className="ranah-screen-count">{active+1} / {screens.length}</span>
    </div>
    <div className="ranah-desk">
      <div className="ranah-desk-controls" role="group" aria-label={en?"Product screens":"Layar aplikasi"}>
        {screens.map((item,i)=><button type="button" key={i} aria-pressed={i===active} onClick={()=>select(i)}>
          {item.label || item.alt || (en?"Screen ":"Layar ")+(i+1)}
        </button>)}
      </div>
      {current.description && <p className="ranah-screen-note" aria-live="polite">{current.description}</p>}
      <div className="ranah-screen"><Screen key={active+":"+current.src} item={current} lang={lang}/></div>
    </div>
  </section>;
}
