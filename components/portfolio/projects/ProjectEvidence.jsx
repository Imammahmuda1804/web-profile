"use client";

import { useState } from "react";
import Image from "next/image";
import PipelineArt from "./PipelineArt";

function Flow({section,lang}){
  const [selected,setSelected]=useState(0);
  const index=Math.min(selected,section.rows.length-1);
  return <section className="review-pipeline">
    <div className="pipeline-intro">
      <h2>{section.title}</h2>
      {section.summary && <p>{section.summary}</p>}
      {section.body && <p className="editorial-lede">{section.body}</p>}
    </div>
    {section.rows.length>0 && <div className="pipeline-board" data-stage={index} data-instant="false">
      {section.rows.length===3 && <div className="pipeline-visual" data-parallax="diagram"><PipelineArt/></div>}
      <div className="pipeline-body">
        <div className="pipeline-controls" role="group" aria-label={section.title}>
          {section.rows.map(([label],i)=><button key={i} type="button" aria-pressed={i===index} onClick={()=>setSelected(i)}>
            {i+1}. {label}
          </button>)}
        </div>
        <p aria-live="polite">{section.rows[index][1]}</p>
      </div>
    </div>}
    <Illustration section={section} lang={lang}/>
  </section>;
}

function Illustration({section,lang}){
  return <>
    {section.image && <a href={section.image} target="_blank" rel="noreferrer" className="my-4 block">
      <Image src={section.image} alt={section.title} width={800} height={600} unoptimized
        style={{width:"100%",height:"auto",maxWidth:560,marginInline:"auto"}}/>
      <span className="underline">{lang==="en"?"Enlarge image":"Perbesar gambar"}</span>
    </a>}
    {section.source && <small>{section.source}</small>}
  </>;
}

export default function ProjectEvidence({sections,focus,lang}){
  return sections.map((section,i)=>{
    const {kind,rows,title,body,summary}=section;
    if(kind==="flow")return <Flow key={i} section={section} lang={lang}/>;
    const active=!!focus && focus===section.focus;
    const content=<>
      {summary && <p>{summary}</p>}
      {body && <p className="whitespace-pre-line">{body}</p>}
      {!!rows.length && <dl>{rows.map(([label,value],j)=><div key={j}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      <Illustration section={section} lang={lang}/>
    </>;
    if(kind==="sample" && (active || !section.focus))return <section className="studio-sample" key={i}>
      <h2>{title}</h2>{content}
    </section>;
    return <section className="ranah-proof" key={i}>
      <details open={active}><summary>{title}</summary>{content}</details>
    </section>;
  });
}
