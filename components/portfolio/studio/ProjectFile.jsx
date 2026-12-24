"use client";

import { useState } from "react";
import { FiArrowRight, FiMail, FiLink } from "react-icons/fi";
import { translations } from "@/data/translations";
import { professionalUrl,studyUrl } from "@/lib/portfolioRoutes.mjs";
import { projectBlocks } from "@/lib/projectBlocks.mjs";
import { CaseHero,CaseBlock } from "../projects/ProjectCaseBlocks";

// Keep the leading story in the author's order. Only filter a long run of
// optional details, and keep the complete document in the HTML for print.
function ProfessionalBlocks({blocks,render,lang}){
  const [filter,setFilter]=useState("");
  const start=blocks.findLastIndex(b=>b.inline || b.open || b.primary)+1;
  const optional=blocks.slice(start);
  if(optional.length<6)return blocks.map(render);
  const en=lang==="en";
  const group=b=>b.custom || b.key==="files"?"evidence":
    ["design","testing","tools"].includes(b.key)?"technical":"process";
  const groups=[["process",en?"Process":"Proses"],["evidence",en?"Work samples":"Bukti kerja"],["technical",en?"Technical":"Teknis"]]
    .filter(([id])=>optional.some(b=>group(b)===id));
  if(groups.length<2)return blocks.map(render);
  const active=groups.some(([id])=>filter===id) || filter==="all"?filter:groups[0][0];
  return <>
    {blocks.slice(0,start).map(render)}
    <div className="case-tabs case-filters" role="group" aria-label={en?"Filter details":"Saring rincian"}>
      {[...groups,["all",en?"All":"Semua"]].map(([id,label])=>
        <button type="button" key={id} aria-pressed={active===id}
          onClick={()=>setFilter(id)} aria-controls="case-more">{label}</button>)}
    </div>
    <div id="case-more" data-filter={active}>
      {optional.map(b=><div key={b.key} data-filtered={active!=="all" && group(b)!==active}>{render(b)}</div>)}
    </div>
  </>;
}

function StudioPanels({blocks,render,lang}){
  const en=lang==="en";
  const groups=[["summary",en?"Overview":"Ringkasan"],["evidence",en?"Work samples":"Bukti kerja"],["detail",en?"Details":"Rincian"]]
    .filter(([id])=>blocks.some(b=>b.group===id));
  const [selected,select]=useState("");
  const current=groups.find(([id])=>id===selected)?.[0] || groups[0]?.[0];
  if(groups.length<2)return blocks.map(render);
  return <>
    <div className="case-tabs" role="group" aria-label={en?"Case study sections":"Bagian studi kasus"}>
      {groups.map(([id,label])=><button type="button" key={id} aria-pressed={id===current}
        aria-controls="case-panel" onClick={()=>select(id)}>{label}</button>)}
    </div>
    <div id="case-panel">{blocks.filter(b=>b.group===current).map(render)}</div>
  </>;
}

export default function ProjectFile({project,role,lang,next,onNext,nextHref,cvHref,professional=false,email,preview=false,focus=role?.focus,roleId=role?.role,roleTitle=role?.title}) {
  const en=lang==="en";
  const blocks=projectBlocks(project,{lang,view:professional?"professional":"studio",role:roleId,focus});
  const feature=blocks[0]?.key==="media" && blocks[0].inline;
  const content=feature?blocks.slice(1):blocks;
  const render=b=><CaseBlock key={b.key} block={b} {...{project,lang,roleTitle}}/>;
  const [copy,setCopy]=useState("");
  async function share(){
    const url=new URL(professional?professionalUrl(lang,roleId,project):studyUrl(project,lang,roleId),location.origin).href;
    try{await navigator.clipboard.writeText(url);setCopy(en?"Link copied":"Tautan disalin");}
    catch{setCopy(url);}
  }
  const subject=(en?"About ":"Tentang proyek ")+[project.title,roleTitle].filter(Boolean).join(" · ");
  const nextLabel=next && <><span><small>{en?"Next project":"Proyek berikutnya"}</small>{next.title}</span><FiArrowRight/></>;
  return <article className="editorial-case case-study" data-reading={professional}>
    <CaseHero project={project} lang={lang} t={translations[lang]}>
      {feature && render(blocks[0])}
    </CaseHero>
    <div className="case-blocks">
      {professional?<ProfessionalBlocks blocks={content} render={render} lang={lang}/>:
        <StudioPanels blocks={content} render={render} lang={lang}/>}
    </div>
    {!preview && <div className="study-share">
      {!professional && <a href={professionalUrl(lang,roleId,project)}>{en?"Read full case study":"Baca studi kasus lengkap"}<FiArrowRight/></a>}
      <button onClick={share} type="button"><FiLink aria-hidden="true"/>{en?"Copy link":"Salin tautan"}</button>
      <span role="status">{copy}</span>
    </div>}
    {(email || next || role || cvHref) && <footer className="case-next">
      {!role && cvHref && <a href={cvHref}><FiArrowRight/>{en?"Choose a CV":"Pilih CV"}</a>}
      {role && <a href={role.url} download data-role={role.role}><FiArrowRight/>{en?"Download CV":"Unduh CV"} · {role.title}</a>}
      {email && <a href={"mailto:"+email+"?subject="+encodeURIComponent(subject)}><FiMail/>{en?"Discuss this project":"Bahas proyek ini"}</a>}
      {next && (nextHref?<a href={nextHref}>{nextLabel}</a>:<button onClick={onNext}>{nextLabel}</button>)}
    </footer>}
  </article>;
}
