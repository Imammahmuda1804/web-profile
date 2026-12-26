import { useState } from "react";
import { isFigmaEmbed, projectStatuses } from "@/lib/projectModel.mjs";
import CaseIntro from "./CaseIntro";
import ProjectActions from "./ProjectActions";
import ProjectDemo from "./ProjectDemo";
import ProjectEvidence from "./ProjectEvidence";
import SystemDiagrams from "./SystemDiagrams";
import ProjectMetrics from "./ProjectMetrics";
import { FiArrowUpRight } from "react-icons/fi";

export function CaseHero({project,lang,t,children}) {
  const en=lang==="en";
  const facts=[
    [en?"Role":"Peran",project.shortRole],
    [en?"Year":"Tahun",!project.duration?.includes(String(project.year)) && project.year],
    [en?"Duration":"Durasi",project.duration],
    ["Status",projectStatuses[project.status]?.[lang]],
  ].filter(([,value])=>value);
  return <header className="case-overview" data-with-visual={!!children}>
    <div className="case-hero-copy">
      <h1 className="editorial-heading">{project.title}</h1>
      {facts.length>0 && <dl className="case-facts">
        {facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
      {project.summary && <CaseIntro description={project.summary}/>}
      <div className="case-actions"><ProjectActions project={project} t={t.projects}/></div>
    </div>
    {children}
  </header>;
}

function CaseMedia({project,block,lang}){
  const en=lang==="en";
  const href=project.links.figmaEmbed;
  const embed=isFigmaEmbed(href)?new URL(href):null;
  if(embed && !embed.searchParams.has("embed-host"))embed.searchParams.set("embed-host","portfolio");
  return <div className="case-media-block">
    <ProjectDemo screens={block.value} title={block.title} lang={lang} showTitle={block.inline}/>
    {embed && <details className="reading-more">
      <summary>{en?"Open Figma prototype":"Buka prototipe Figma"}</summary>
      <iframe className="case-embed" loading="lazy" src={embed.href} title={project.title+" · Figma"}/>
    </details>}
  </div>;
}

function Figures({items,lang}){
  const [all,show]=useState(false);
  const en=lang==="en";
  return <>
    <div className="case-figures" data-short={!all && items.length>=3}><ProjectMetrics metrics={items} lang={lang} animate/></div>
    {items.length>3 && <button type="button" className="metric-more" aria-expanded={all} onClick={()=>show(!all)}>
      {all?(en?"Show fewer figures":"Ringkas metrik"):(en?"Show all figures":"Lihat semua metrik")+" ("+items.length+")"}
    </button>}
  </>;
}

function BlockBody({block,project,lang}){
  const {key,value,custom}=block;
  if(custom)return <ProjectEvidence section={value} lang={lang}/>;
  switch(key){
    case "media":return <CaseMedia {...{project,block,lang}}/>;
    case "metrics":return <Figures items={value} lang={lang}/>;
    case "timeline":return <div className="study-story"><ol>{value.map((step,i)=><li key={i}>{step}</li>)}</ol></div>;
    case "design":return <SystemDiagrams diagrams={value} lang={lang}/>;
    case "files":return <div className="study-files">{value.map((a,i)=>
      <a key={i} href={a.src} target="_blank" rel="noreferrer">
        {lang==="en" && a.name_en || a.name}<FiArrowUpRight aria-hidden="true"/>
      </a>)}</div>;
    case "tools":return <ul className="study-tools">{value.map(tag=><li key={tag}>{tag}</li>)}</ul>;
    default:return <p>{value}</p>;
  }
}

export function CaseBlock({block,project,lang,roleTitle}){
  const {key,title,inline,open,primary}=block;
  const content=<div className="block-content"><BlockBody {...{block,project,lang}}/></div>;
  const heading=<>{primary && roleTitle && <small className="block-role">{roleTitle}</small>}{title}</>;
  const props={id:"case-"+key,"data-block":key,"data-priority":!!primary};
  if(!inline)return <details {...props} className="case-fold" open={open} suppressHydrationWarning>
    <summary><span>{heading}</span></summary>{content}
  </details>;
  return <section {...props} tabIndex={-1} className="case-highlight">
    {key!=="media" && <h2 className={key==="metrics" && !primary && !block.named?"sr-only":undefined}>{heading}</h2>}
    {content}
  </section>;
}
