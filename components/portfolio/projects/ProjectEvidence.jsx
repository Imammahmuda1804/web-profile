"use client";

import { useState } from "react";
import Image from "next/image";


function Flow({section,lang}){
  const [selected,setSelected]=useState(0);
  const index=Math.min(selected,section.rows.length-1);
  return <section>
    <div className="study-flow">
      <h3>{section.title}</h3>
      {section.summary && <p>{section.summary}</p>}
      {section.body && <p>{section.body}</p>}
      {section.rows.length>0 && <>
        <div className="flow-options" role="group" aria-label={section.title}>
          {section.rows.map(([label],i)=><button key={i} type="button" aria-pressed={i===index} onClick={()=>setSelected(i)}>
            <span>{String(i+1).padStart(2,"0")}</span>{label}
          </button>)}
        </div>
        <p aria-live="polite">{section.rows[index][1]}</p>
      </>}
    </div>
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
    return <details key={i} className="study-proof" open={active || (!focus && i===0)} suppressHydrationWarning>
      <summary>{title}</summary>{content}
    </details>;
  });
}
