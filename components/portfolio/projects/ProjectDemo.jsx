"use client";

import { ProjectVideoPlayer } from "./ProjectMedia";
import Image from "next/image";
import { useRef, useState } from "react";
import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut } from "react-icons/fi";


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
          <Image src={item.src} alt={item.alt || item.label || ""} fill loading="eager" sizes="(max-width: 760px) 100vw, 75vw" unoptimized={!!focus}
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

export default function ProjectDemo({screens,title,lang,showTitle=true}){
  const [selected,select]=useState(0);
  const pointer=useRef(null);
  const count=screens.length;
  const active=Math.min(selected,count-1);
  const current=screens[active];
  const en=lang==="en";
  if(!current)return null;
  const step=delta=>select(i=>(i+count+delta)%count);
  const video=current.type==="video";
  function startSwipe(event){
    if(count>1 && !video && event.pointerType==="touch" && event.isPrimary && !event.target.closest("a,button"))
      pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY};
  }
  function finishSwipe(event){
    const start=pointer.current;
    pointer.current=null;
    if(!start || start.id!==event.pointerId)return;
    const dx=event.clientX-start.x;
    if(Math.abs(dx)>Math.max(42,1.6*Math.abs(event.clientY-start.y)))step(dx<0?1:-1);
  }
  function arrows(event){
    if(event.key==="ArrowRight" || event.key==="ArrowLeft"){
      event.preventDefault();
      event.stopPropagation();
      step(event.key==="ArrowRight"?1:-1);
    }
  }
  return <div id="case-demo" className="study-demo" role="group" aria-label={title}>
    <div className="demo-heading">
      <span>{showTitle && title}</span>
      {count>1 && <div onKeyDown={arrows}>
        <button type="button" aria-label={en?"Previous slide":"Media sebelumnya"} onClick={()=>step(-1)}><FiChevronLeft/></button>
        <span>{active+1} / {count}</span>
        <button type="button" aria-label={en?"Next slide":"Media berikutnya"} onClick={()=>step(1)}><FiChevronRight/></button>
      </div>}
    </div>
    <div className="demo-frame" key={active+":"+current.src} onPointerDown={startSwipe}
      onPointerUp={finishSwipe} onPointerCancel={()=>{pointer.current=null;}}>
      {video?<ProjectVideoPlayer id="study-video" media={current} title={title} lang={lang}/>:
        <div className="ranah-screen"><Screen item={current} lang={lang}/></div>}
    </div>
    {count>1 && <noscript><ul>{screens.slice(1).map((item,i)=>
      <li key={i}><a href={item.src}>{item.label || item.alt || "Media "+(i+2)}</a></li>)}</ul></noscript>}
    <div aria-live="polite" aria-atomic="true" className="demo-caption">
      {current.label && <strong>{current.label}</strong>}
      {!video && current.description && <p>{current.description}</p>}
      {!current.label && !current.description && <span>{current.alt || "Media "+(active+1)}</span>}
    </div>
  </div>;
}
