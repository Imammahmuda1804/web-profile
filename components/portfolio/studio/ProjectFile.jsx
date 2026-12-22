import { useState } from "react";
import { FiArrowRight, FiMail } from "react-icons/fi";
import { translations } from "@/data/translations";
import { studyUrl } from "@/lib/portfolioRoutes.mjs";
import ProjectMetrics from "../projects/ProjectMetrics";
import ProjectEvidence from "../projects/ProjectEvidence";
import { CaseHero, CaseMedia, CaseStory, CaseTools } from "../projects/ProjectCaseBlocks";
import ProjectDemo from "../projects/ProjectDemo";

export default function ProjectFile({project,role,lang,next,onNext,email,preview=false,focus=role?.focus}) {
  const t=translations[lang];
  const en=lang==="en";
  const screens=project.media.filter(m=>m.type==="image" && m.demo);
  const [copy,setCopy]=useState("");
  async function share(){
    const url=new URL(studyUrl(project,lang,role?.role),location.origin).href;
    try{await navigator.clipboard.writeText(url);setCopy(en?"Link copied":"Tautan disalin");}
    catch{setCopy(url);}
  }
  const study=project.caseStudy || {};
  const labels={...t.projects.caseStudyLabels,
    testing:en?"Testing":"Pengujian",lessons:en?"Challenges and lessons":"Tantangan dan pembelajaran"};
  const introduction=project.summary || project.description;
  const contribution=study.role || project.role;
  const subject=(en?"About ":"Tentang proyek ")+[project.title,role?.title].filter(Boolean).join(" · ");
  return <article className="editorial-case space-y-8">
    <CaseHero {...{project,introduction,lang,t}} hasDemo={screens.length>0} contribution={contribution!==introduction && contribution}/>
    {!preview && <div className="study-share">
      <button onClick={share}>{en?"Copy case study link":"Salin tautan studi kasus"}</button>
      <span role="status">{copy}</span>
    </div>}
    {project.metrics.length>0 && <ProjectMetrics metrics={project.metrics} lang={lang} animate/>}
    {study.result && <section className="case-result">
      <h2>{en?"Outcome":"Hasil"}</h2><p className="whitespace-pre-line">{study.result}</p>
    </section>}
    {screens.length>0 && <ProjectDemo screens={screens} title={project.title} lang={lang}/>}
    <ProjectEvidence sections={project.sections} focus={focus} lang={lang}/>
    <CaseMedia project={project} lang={lang} modal={t.modal}/>
    {project.description && ![introduction,study.context,study.solution].includes(project.description) &&
      <details className="reading-more"><summary>{en?"Project description":"Deskripsi lengkap"}</summary>
        <p className="case-extra-copy">{project.description}</p>
      </details>}
    <CaseStory {...{project,lang,labels,study}}/>
    {project.attachments?.length>0 && <section>
      <h2 className="font-display text-xl font-bold">{en?"Project documents":"Lampiran proyek"}</h2>
      <div className="world-directory">{project.attachments.map(a=>
        <a key={a.src} href={a.src} target="_blank" rel="noreferrer">
          <span>{en && a.name_en || a.name}<small>{a.src.endsWith(".pdf")?(en?"Download PDF":"Unduh PDF"):(en?"Open image":"Lihat gambar")}</small></span>
          <FiArrowRight/>
        </a>)}</div>
    </section>}
    <CaseTools tags={project.tags} label={labels.tech}/>
    {(email || next || role) && <footer className="case-next">
      {role && <a href={role.url} download data-role={role.role}><FiArrowRight/>{en?"Download CV":"Unduh CV"} · {role.title}</a>}
      {email && <a href={"mailto:"+email+"?subject="+encodeURIComponent(subject)}><FiMail/>{en?"Discuss this project":"Bahas proyek ini"}</a>}
      {next && <button onClick={onNext}><span><small>{en?"Next project":"Proyek berikutnya"}</small>{next.title}</span><FiArrowRight/></button>}
    </footer>}
  </article>;
}
