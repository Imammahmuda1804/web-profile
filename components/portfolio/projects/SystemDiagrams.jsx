import { useRef, useState } from "react";
import Image from "next/image";
import { FiArrowUpRight, FiMaximize2, FiX } from "react-icons/fi";
import CertificateZoom from "../credentials/CertificateZoom";

function DiagramImage({image,label,en}){
  const dialog=useRef(null);
  const [aspect,setAspect]=useState(0);
  const [failed,setFailed]=useState(false);
  const zoom=en?{zoom:"Diagram zoom",zoomIn:"Zoom in",zoomOut:"Zoom out",zoomReset:"Reset zoom"}:
    {zoom:"Perbesaran diagram",zoomIn:"Perbesar",zoomOut:"Perkecil",zoomReset:"Atur ulang"};
  function enlarge(event){
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    const img=event.currentTarget.querySelector("img");
    if(!img?.naturalWidth || !dialog.current?.showModal)return;
    event.preventDefault();
    setAspect(img.naturalWidth/img.naturalHeight);
    dialog.current.showModal();
  }
  if(!image || failed)return <p>{en?"Diagram unavailable":"Gambar diagram belum tersedia"}</p>;
  return <div className="diagram-image">
    <a href={image} target="_blank" rel="noreferrer" onClick={enlarge}>
      <Image src={image} alt={label} width={920} height={600} unoptimized onError={()=>setFailed(true)}/>
      <span><FiMaximize2 aria-hidden="true"/>{en?"Enlarge diagram":"Perbesar diagram"}</span>
    </a>
    <dialog ref={dialog} className="diagram-viewer" aria-label={label} style={{"--diagram-ratio":aspect}}
      onClose={()=>setAspect(0)} onCancel={event=>event.stopPropagation()}
      onClick={event=>{if(event.target===dialog.current)dialog.current.close();}}>
      <div className="diagram-panel">
        <div className="diagram-bar">
          <strong>{label}</strong>
          <a href={image} target="_blank" rel="noreferrer">{en?"Original":"Buka asli"} <FiArrowUpRight aria-hidden="true"/></a>
          <button type="button" aria-label={en?"Close diagram":"Tutup diagram"} onClick={()=>dialog.current.close()}><FiX/></button>
        </div>
        {!!aspect && <CertificateZoom labels={zoom} maxZoom={8}>
          <Image src={image} alt={label} fill unoptimized draggable={false} style={{objectFit:"contain"}}/>
        </CertificateZoom>}
      </div>
    </dialog>
  </div>;
}

function Sequence({edges}){
  const actors=[...new Set(edges.flatMap(edge=>[edge.from,edge.to]))];
  const simple=actors.length>5 || edges.some(e=>e.from===e.to);
  return <div className="sequence" data-compact={simple} style={{"--actors":actors.length}}>
    <div className="participants" aria-hidden="true">{actors.map(actor=><strong key={actor}>{actor}</strong>)}</div>
    <ol>
      {edges.map(({from,to,message,reply},i)=>{
        const a=actors.indexOf(from),b=actors.indexOf(to);
        return <li key={i}>
          <span className="participants-mini">{from} → {to}</span>
          <span className="message" data-return={reply} data-reverse={a>b}
            style={{"--start":Math.min(a,b),"--span":Math.abs(a-b)}}>{message}</span>
        </li>;
      })}
    </ol>
  </div>;
}

function Relations({edges}){
  return <ul className="relations">{edges.map(({from,to,cardinality,message},i)=>
    <li key={i}><code>{from}</code><span className="mapping">{cardinality}</span>
      <code>{to}</code>{message && <span className="columns">{message}</span>}</li>)}</ul>;
}

export default function SystemDiagrams({diagrams,lang}){
  const en=lang==="en";
  return <div className="study-design">
    {diagrams.map(({label,description,source,edges,type,status,image},i)=>
      <figure key={i}>
        <figcaption>
          {type!=="image" && !!edges?.length && <small>{en?"Simplified view":"Versi ringkas"}</small>}
          <h3>{label}</h3>{(description || status) && <p>{description || status}</p>}
          {source && <small>{source}</small>}
        </figcaption>
        {type==="image"?<DiagramImage key={image} {...{image,label,en}}/>:
          !!edges?.length && (type==="erd"?<Relations edges={edges}/>:<Sequence edges={edges}/>)}
      </figure>)}
  </div>;
}
