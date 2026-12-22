import { useState, useRef } from "react";
import Image from "next/image";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { photoStyle } from "@/lib/studioCollection.mjs";

function Print({photo,title,en}){
  const [status,setStatus]=useState("loading");
  return <div className="photo-mount" data-portrait={!!photo.portrait}>
    {status==="failed" ? title && <button onClick={()=>setStatus("loading")}>
      {en?"Retry loading photo":"Muat ulang foto"}
    </button> : <>
      {status==="loading" && title && <span role="status">{en?"Loading photo…":"Memuat foto…"}</span>}
      <Image src={photo.src} alt={title} fill loading="eager" unoptimized style={photo.local?{objectFit:"contain",background:"#f6f2eb"}:photoStyle(photo)}
        onLoad={()=>setStatus("ready")} onError={()=>setStatus("failed")}/>
    </>}
  </div>;
}

export function Album({photos,en,instant,play,removePhoto,error}){
  const [page,setPage]=useState(0);
  const [turn,setTurn]=useState(null);
  const touch=useRef(null);
  if(!photos.length)return <p>{en?"No photos yet.":"Album belum berisi foto."}</p>;
  function flip(step){
    const next=page+step;
    if(!photos[next])return;
    play("paper");
    setTurn(instant?null:{page,step});
    setPage(next);
  }
  const photo=photos[page];
  const label=(en?photo.title_en:photo.title)||photo.title||photo.title_en;
  const title=label || (photo.portrait?(en?"Portrait":"Potret"):(en?"Photo ":"Foto ")+(page+1));
  const story=(en?photo.description_en:photo.description)||photo.description||photo.description_en;
  const base=turn?.step<0?photos[turn.page]:photo;
  return <div className="bound-album" onTouchStart={e=>{touch.current=e.touches[0];}}
    onTouchEnd={e=>{
      if(!touch.current)return;
      const d=touch.current.clientX-e.changedTouches[0].clientX;
      if(Math.abs(d)>42 && Math.abs(touch.current.clientY-e.changedTouches[0].clientY)<Math.abs(d))flip(Math.sign(d));
      touch.current=null;
    }} onKeyDown={e=>{
      if(["ArrowRight","ArrowLeft"].includes(e.key)){e.preventDefault();flip(e.key==="ArrowRight"?1:-1);}
    }}>
    <div className="album-spread">
      <div className="album-copy" aria-live="polite">
        <small>{[photo.location,photo.date].filter(Boolean).join(" · ")}</small>
        <h3>{title}</h3>
        {story && <p>{story}</p>}
        {photo.local && <div className="snapshot-actions">
          <p>{en?"This browser keeps your five latest shots.":"Lima foto terbaru disimpan di browser ini."}</p>
          <a href={photo.src} download="studio-imam.jpg">{en?"Download photo":"Unduh foto"}</a>
          <button onClick={()=>{setTurn(null);setPage(0);removePhoto(photo.src);}}>{en?"Remove photo":"Hapus foto"}</button>
        </div>}
        {error && <p role="status">{error}</p>}
      </div>
      <div className="album-print">
        <Print key={base.src} photo={base} title={title} en={en}/>
        {turn && <div aria-hidden="true" key={page} className="turn-sheet" data-back={turn.step<0} onAnimationEnd={()=>setTurn(null)}>
          <Print photo={turn.step<0?photo:photos[turn.page]} title=""/>
        </div>}
      </div>
    </div>
    <div className="album-pages">
      <button aria-label={en?"Previous photo":"Foto sebelumnya"} disabled={!page} onClick={()=>flip(-1)}><FiArrowLeft/></button>
      <span>{String(page+1).padStart(2,"0")} / {String(photos.length).padStart(2,"0")}</span>
      <button aria-label={en?"Next photo":"Foto berikutnya"} disabled={page===photos.length-1} onClick={()=>flip(1)}><FiArrowRight/></button>
    </div>
  </div>;
}

export function Newspaper({stories,en,navigate}){
  return <article className="broadsheet">
    <div className="press-name" aria-hidden="true">Daily Bugle</div>
    <div className="press-dateline"><span>Studio Imam</span><span>{en?"Portfolio edition":"Edisi portofolio"}</span></div>
    {stories.map(({card,index,id,source,date,label})=>
      <section key={source}>
        <small>{[label,date].filter(Boolean).join(" · ")}</small>
        <h3>{card.title}</h3>
        {card.image && <Image unoptimized src={card.image} alt={card.title} width={720} height={480}/>}
        {card.text && <p>{card.text}</p>}
        <button onClick={()=>navigate(id,index,"detail")}>{en?"Read more":"Baca selengkapnya"} <FiArrowRight/></button>
      </section>)}
    {!stories.length && <p>{en?"No stories published.":"Belum ada kabar yang diterbitkan."}</p>}
  </article>;
}
