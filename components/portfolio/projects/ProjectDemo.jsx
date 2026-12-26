"use client";

import { ProjectVideoPlayer } from "./ProjectMedia";
import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut, FiMaximize2, FiX } from "react-icons/fi";


// Highlights are percentages of the source image. Keep the crop within its edges.
function zoomTransform(left,top,w,h){
  if(!w || !h)return null;
  const scale=Math.min(4,94/Math.max(w,h));
  if(scale<=1)return null;
  const offset=center=>Math.max(100*(1-scale),Math.min(0,50-center*scale));
  return `translate(${offset(left+w/2)}%,${offset(top+h/2)}%) scale(${scale})`;
}

function Screen({item,lang,expand}){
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
      {!failed && <button className="ranah-screen-link gallery-open" type="button" onClick={expand}>
        <FiMaximize2 aria-hidden="true"/>{en?"Full screen":"Layar penuh"}
      </button>}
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

function Comparison({before,after,en}){
  const [percent,set]=useState(50);
  const label=en?"Compare before and after":"Bandingkan sebelum dan sesudah";
  return <details className="compare-images">
    <summary>{label}</summary>
    <div>
      <Image src={before.src} fill sizes="(max-width:720px) 100vw, 550px" alt={before.alt || (en?"Before":"Sebelum")}/>
      <Image src={after.src} fill sizes="(max-width:720px) 100vw, 550px" alt={after.alt || (en?"After":"Sesudah")}
        style={{clipPath:"inset(0 0 0 "+percent+"%)"}}/>
      <span style={{left:percent+"%"}}/>
    </div>
    <label>{en?"Before":"Sebelum"}<input aria-label={label} type="range" min="0" max="100" value={percent}
      onChange={e=>set(Number(e.target.value))}/>{en?"After":"Sesudah"}</label>
  </details>;
}

export default function ProjectDemo({screens,title,lang,showTitle=true}){
  const [selected,select]=useState(0);
  const pointer=useRef(null);
  const count=screens.length;
  const active=Math.min(selected,count-1);
  const current=screens[active];
  const en=lang==="en";
  const modal=useRef(null);
  const trigger=useRef(null);
  const [expanded,expand]=useState(false);
  const [zoom,scale]=useState(1);
  const before=screens.find(m=>m.type==="image" && m.comparison==="before");
  const after=screens.find(m=>m.type==="image" && m.comparison==="after");
  useEffect(()=>{
    if(!expanded)return;
    const node=modal.current;
    node.showModal();
    return ()=>node.close();
  },[expanded]);
  if(!current)return null;
  function step(delta){
    scale(1);
    select(i=>(i+count+delta)%count);
  }
  function close(){
    modal.current.close();
    expand(false);
    scale(1);
    const back=trigger.current;
    if(back?.isConnected)back.focus({preventScroll:true});
    else document.getElementById("case-demo")?.focus({preventScroll:true});
  }
  const video=current.type==="video";
  function startSwipe(event){
    if(count>1 && !video && zoom===1 && event.pointerType==="touch" && event.isPrimary && !event.target.closest("a,button"))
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
    if(count>1 && event.target.tagName!=="VIDEO" && (event.key==="ArrowRight" || event.key==="ArrowLeft")){
      event.preventDefault();
      event.stopPropagation();
      step(event.key==="ArrowRight"?1:-1);
    }
  }
  return <div id="case-demo" className="study-demo" role="group" tabIndex={-1} aria-label={title}>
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
      {video?<>
        {!expanded && <ProjectVideoPlayer id="study-video" media={current} title={title} lang={lang}/>}
        <button type="button" className="gallery-open" onClick={event=>{trigger.current=event.currentTarget;expand(true);}}>{en?"Full screen":"Layar penuh"}</button>
      </>:<div className="ranah-screen"><Screen item={current} lang={lang}
        expand={event=>{trigger.current=event.currentTarget;expand(true);}}/></div>}
    </div>
    {count>1 && <ul className="gallery-fallback">{screens.slice(1).map((item,i)=>
      <li key={i}><a href={item.src}>{item.label || item.alt || "Media "+(i+2)}</a></li>)}</ul>}
    <div aria-live="polite" aria-atomic="true" className="demo-caption">
      {current.label && <strong>{current.label}</strong>}
      {!video && current.description && <p>{current.description}</p>}
      {!current.label && !current.description && <span>{current.alt || "Media "+(active+1)}</span>}
    </div>
    {before && after && before.src!==after.src && <Comparison {...{before,after,en}}/>}
    {expanded && <dialog ref={modal} className="full-gallery" aria-label={title}
      onKeyDown={event=>{event.stopPropagation();arrows(event);}} onCancel={event=>{event.preventDefault();close();}}>
      <div className="gallery-buttons">
        {count>1 && <>
          <button type="button" onClick={()=>step(-1)} aria-label={en?"Previous":"Sebelumnya"}><FiChevronLeft/></button>
          <span>{active+1} / {count}</span>
          <button type="button" onClick={()=>step(1)} aria-label={en?"Next":"Berikutnya"}><FiChevronRight/></button>
        </>}
        {!video && <button type="button" onClick={()=>scale(zoom===1?2:1)} aria-pressed={zoom>1}>
          {zoom>1?<FiZoomOut/>:<FiZoomIn/>}{zoom>1?(en?"Fit":"Sesuaikan"):"2×"}
        </button>}
        <button type="button" onClick={close} aria-label={en?"Close gallery":"Tutup galeri"}><FiX/></button>
      </div>
      <div key={active} className="full-gallery-media" data-zoom={zoom} tabIndex={0}
        onPointerDown={startSwipe} onPointerUp={finishSwipe} onPointerCancel={()=>{pointer.current=null;}}>
        {video?<ProjectVideoPlayer id="gallery-video" media={current} title={title} lang={lang}/>:
          <div style={{width:zoom*100+"%",height:zoom*100+"%"}}>
            <Image unoptimized fill src={current.src} alt={current.alt || current.label || title}/>
          </div>}
      </div>
      <div className="full-caption" aria-live="polite"><strong>{current.label || current.alt}</strong>
        {current.description && <p>{current.description}</p>}</div>
    </dialog>}
  </div>;
}
