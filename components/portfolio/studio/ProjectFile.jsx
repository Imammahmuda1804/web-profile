import { FiArrowRight, FiMail } from "react-icons/fi";
import { translations } from "@/data/translations";
import { workSample } from "@/lib/studioEvidence.mjs";
import { projectSlug } from "@/lib/portfolioRoutes.mjs";
import ProjectMetrics from "../projects/ProjectMetrics";
import ProjectEvidence from "../projects/ProjectEvidence";
import { CaseHero, CaseMedia, CaseStory, CaseTools } from "../projects/ProjectCaseBlocks";
import RanahDemo from "../projects/RanahDemo";
import ReviewPipeline from "../projects/ReviewPipeline";
import PipelineArt from "../projects/PipelineArt";

export default function ProjectFile({project,role,lang,next,onNext,email}) {
  const t=translations[lang];
  const en=lang==="en";
  const slug=projectSlug(project);
  const {isRanah}=project;
  const study=project.caseStudy || {};
  const sample=role?.examples.some(c=>c.key===slug)?workSample(project,role.focus,en):null;
  const labels={...t.projects.caseStudyLabels,
    testing:en?"Testing":"Pengujian",lessons:en?"Challenges and lessons":"Tantangan dan pembelajaran"};
  const introduction=project.summary || project.description;
  const contribution=study.role || project.role;
  const subject=(en?"About ":"Tentang proyek ")+(isRanah?"Ranah Insight":project.title);
  return <article className="editorial-case space-y-8">
    <CaseHero {...{project,introduction,lang,t}} contribution={contribution!==introduction && contribution}/>
    {sample && <section className="studio-sample">
      <h2>{sample.title}</h2>
      <dl>{sample.rows.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    </section>}
    {(isRanah || slug==="lms-pt-inovindo") && <ProjectEvidence slug={slug} isRanah={isRanah} result={study.result} lang={lang} detailed/>}
    {project.metrics.length>0 && <ProjectMetrics metrics={project.metrics} lang={lang} animate/>}
    {study.result && isRanah && /90[.,]61%.*97[.,]49%.*12[.,]504/i.test(study.result)
      ? <details className="reading-more"><summary>{en?"Model scores and test coverage":"Rincian akurasi dan pengujian"}</summary><p>{study.result}</p></details>
      : study.result && <section className="case-result">
      <h2>{en?"Outcome":"Hasil"}</h2><p>{study.result}</p>
    </section>}
    {isRanah && <RanahDemo lang={lang}/>}
    <CaseMedia project={project} lang={lang} modal={t.modal}/>
    {project.description && ![introduction,study.context,study.solution].includes(project.description) &&
      <details className="reading-more"><summary>{en?"Project description":"Deskripsi lengkap"}</summary>
        <p className="case-extra-copy">{project.description}</p>
      </details>}
    {isRanah && <ReviewPipeline lang={lang}><PipelineArt/></ReviewPipeline>}
    <CaseStory {...{project,study,lang,labels}}/>
    {project.attachments?.length>0 && <section>
      <h2 className="font-display text-xl font-bold">{en?"Project documents":"Lampiran proyek"}</h2>
      <div className="world-directory">{project.attachments.map(a=>
        <a key={a.src} href={a.src} target="_blank" rel="noreferrer">
          <span>{en && a.name_en || a.name}<small>{a.src.endsWith(".pdf")?(en?"Download PDF":"Unduh PDF"):(en?"Open image":"Lihat gambar")}</small></span>
          <FiArrowRight/>
        </a>)}</div>
    </section>}
    <CaseTools tags={project.tags} label={labels.tech}/>
    {(email || next) && <footer className="case-next">
      {email && <a href={"mailto:"+email+"?subject="+encodeURIComponent(subject)}><FiMail/>{en?"Discuss this project":"Bahas proyek ini"}</a>}
      {next && <button onClick={onNext}><span><small>{en?"Next project":"Proyek berikutnya"}</small>{next.title}</span><FiArrowRight/></button>}
    </footer>}
  </article>;
}
