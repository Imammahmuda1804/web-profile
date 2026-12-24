"use client";

import { useState } from "react";
import { FiArrowRight, FiMail } from "react-icons/fi";
import { translations } from "@/data/translations";
import { professionalUrl,studyUrl } from "@/lib/portfolioRoutes.mjs";
import ProjectMetrics from "../projects/ProjectMetrics";
import ProjectEvidence from "../projects/ProjectEvidence";
import { CaseHero, CaseMedia, CaseStory, CaseTools } from "../projects/ProjectCaseBlocks";
import SystemDiagrams from "../projects/SystemDiagrams";
import ProjectDemo from "../projects/ProjectDemo";

export default function ProjectFile({project,role,lang,next,onNext,nextHref,cvHref,professional=false,email,preview=false,focus=role?.focus}) {
  const t=translations[lang];
  const en=lang==="en";
  const screens=project.media.filter(m=>m.type==="image" && m.demo);
  const [copy,setCopy]=useState("");
  async function share(){
    const url=new URL(professional?professionalUrl(lang,role?.role,project):studyUrl(project,lang,role?.role),location.origin).href;
    try{await navigator.clipboard.writeText(url);setCopy(en?"Link copied":"Tautan disalin");}
    catch{setCopy(url);}
  }
  const study=project.caseStudy || {};
  const labels={...t.projects.caseStudyLabels,
    context:en?"User needs":"Kebutuhan pengguna",process:en?"Approach":"Pendekatan",
    solution:en?"Implementation":"Implementasi",testing:en?"What I tested":"Pengujian",lessons:en?"What I learned":"Pelajaran yang saya ambil"};
  const introduction=project.summary || project.description;
  const contribution=study.role;
  const diagrams=study.diagrams || [];
  const evidence=project.sections || [];
  const story=project.processSteps.length || project.description!==introduction && project.description ||
    ["context","process","solution","testing","lessons"].some(key=>study[key]);
  const chapters=[[story,"story",en?"Approach":"Proses"],[diagrams.length,"design",en?"Diagrams":"Diagram"],
    [screens.length,"demo",en?"Screens":"Layar aplikasi"],[evidence.length,"evidence",en?"Work samples":"Bukti kerja"],
    [project.attachments?.length,"files",en?"Documents":"Lampiran"]].filter(([show])=>show);
  const subject=(en?"About ":"Tentang proyek ")+[project.title,role?.title].filter(Boolean).join(" · ");
  const nextLabel=next && <><span><small>{en?"Next project":"Proyek berikutnya"}</small>{next.title}</span><FiArrowRight/></>;
  return <article className="editorial-case case-study">
    <CaseHero {...{project,introduction,lang,t}} hasDemo={screens.length>0} />
    {!preview && <div className="study-share">
      <button onClick={share}>{en?"Copy case study link":"Salin tautan studi kasus"}</button>
      <span role="status">{copy}</span>
      {!professional && <a href={professionalUrl(lang,role?.role,project)}>{en?"Professional view":"Tampilan profesional"}</a>}
    </div>}
    {!!project.metrics.length && <ProjectMetrics metrics={project.metrics} lang={lang}/>}
    {(study.result || contribution) && <div className="study-brief">
      {study.result && <section><h2>{en?"Outcome":"Hasil proyek"}</h2><p>{study.result}</p></section>}
      {contribution && <section><h2>{en?"My contribution":"Kontribusi saya"}</h2><p>{contribution}</p></section>}
    </div>}
    {chapters.length>1 && <nav className="study-jumps" aria-label={en?"Case study contents":"Isi studi kasus"}>
      {chapters.map(([,id,title])=><a key={id} href={"#case-"+id}>{title}</a>)}
    </nav>}
    {story && <CaseStory {...{project,lang,labels,study}}/>}
    {diagrams.length>0 && <SystemDiagrams diagrams={diagrams} lang={lang}/>}
    {screens.length>0 && <ProjectDemo screens={screens} title={project.title} lang={lang}/>}
    {evidence.length>0 && <section className="study-chapter" id="case-evidence">
      <h2>{en?"Work samples":"Bukti kerja"}</h2>
      <ProjectEvidence sections={evidence} focus={focus} lang={lang}/>
    </section>}
    <CaseMedia project={project} lang={lang} modal={t.modal}/>
    {project.attachments?.length>0 && <section id="case-files" className="study-chapter">
      <h2 className="font-display text-xl font-bold">{en?"Project documents":"Lampiran proyek"}</h2>
      <div className="world-directory">{project.attachments.map(a=>
        <a key={a.src} href={a.src} target="_blank" rel="noreferrer">
          <span>{en && a.name_en || a.name}<small>{a.src.endsWith(".pdf")?(en?"Download PDF":"Unduh PDF"):(en?"Open image":"Lihat gambar")}</small></span>
          <FiArrowRight/>
        </a>)}</div>
    </section>}
    <CaseTools tags={project.tags} label={labels.tech}/>
    {(email || next || role || cvHref) && <footer className="case-next">
      {!role && cvHref && <a href={cvHref}><FiArrowRight/>{en?"Choose a CV":"Pilih CV"}</a>}
      {role && <a href={role.url} download data-role={role.role}><FiArrowRight/>{en?"Download CV":"Unduh CV"} · {role.title}</a>}
      {email && <a href={"mailto:"+email+"?subject="+encodeURIComponent(subject)}><FiMail/>{en?"Discuss this project":"Bahas proyek ini"}</a>}
      {next && (nextHref?<a href={nextHref}>{nextLabel}</a>:<button onClick={onNext}>{nextLabel}</button>)}
    </footer>}
  </article>;
}
