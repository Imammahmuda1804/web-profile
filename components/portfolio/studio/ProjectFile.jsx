import { useState } from "react";
import { studyFigures } from "@/lib/roleProof.mjs";
import { FiArrowRight, FiMail } from "react-icons/fi";
import { translations } from "@/data/translations";
import { workSample } from "@/lib/studioEvidence.mjs";
import { projectSlug, studyUrl } from "@/lib/portfolioRoutes.mjs";
import ProjectMetrics from "../projects/ProjectMetrics";
import ProjectEvidence from "../projects/ProjectEvidence";
import { CaseHero, CaseMedia, CaseStory, CaseTools } from "../projects/ProjectCaseBlocks";
import RanahDemo from "../projects/RanahDemo";
import RanahEvidence from "./RanahEvidence";
import ReviewPipeline from "../projects/ReviewPipeline";
import PipelineArt from "../projects/PipelineArt";

export default function ProjectFile({project,role,lang,next,onNext,email}) {
  const t=translations[lang];
  const en=lang==="en";
  const slug=projectSlug(project);
  const [copy,setCopy]=useState("");
  async function share(){
    const url=new URL(studyUrl(project,lang,role?.role),location.origin).href;
    try{await navigator.clipboard.writeText(url);setCopy(en?"Link copied":"Tautan disalin");}
    catch{setCopy(url);}
  }
  const {isRanah}=project;
  const study=project.caseStudy || {};
  const sample=role?.examples.some(c=>c.key===project.slug)?workSample(project,role.focus,en):null;
  const scores=studyFigures(project);
  const labels={...t.projects.caseStudyLabels,
    testing:en?"Testing":"Pengujian",lessons:en?"Challenges and lessons":"Tantangan dan pembelajaran"};
  const introduction=project.summary || project.description;
  const contribution=study.role || project.role;
  const subject=(en?"About ":"Tentang proyek ")+[isRanah?"Ranah Insight":project.title,role?.title].filter(Boolean).join(" · ");
  return <article className="editorial-case space-y-8">
    <CaseHero {...{project,introduction,lang,t}} contribution={contribution!==introduction && contribution}/>
    <div className="study-share">
      <button onClick={share}>{en?"Copy case study link":"Salin tautan studi kasus"}</button>
      <span role="status">{copy}</span>
    </div>
    {project.coursework && <p>{en?"Course project · BuildWithAngga. The diagram outlines the workflow I implemented. The course certificate is attached below.":"Proyek latihan · BuildWithAngga. Diagram menunjukkan alur yang saya kerjakan. Sertifikat kelas ada di lampiran."}</p>}
    {slug==="studio-imam" && <details className="reading-more"><summary>{en?"Check the CMS and fallback views":"Coba alur CMS dan tampilan cadangan"}</summary>
      <p>{en?"Publish a project with an image in the CMS. Find it in the drawer and open its images. Choose Still views in settings and repeat. Switch languages from the case study, then download the CV for your role.":"Terbitkan proyek bergambar di CMS. Buka laci, pilih proyek itu, lalu lihat gambarnya di proyektor. Pilih Gambar studio di pengaturan dan ulangi. Ganti bahasa dari studi kasus, lalu unduh CV sesuai posisi."}</p></details>}
    {isRanah && scores.tests && <RanahEvidence en={en} focus={role?.focus} />}
    {isRanah && sample && role?.focus==="digital-marketing" && <section className="studio-sample">
      <h2>{en?"Content strategy exercise":"Latihan strategi konten"}</h2>
      <p>{en?"For first-time visitors, I would compare mentions of access across destinations and read the underlying reviews. If directions are a recurring concern, I would test a short guide showing how to reach the entrance.":"Untuk wisatawan yang baru pertama berkunjung, saya akan membandingkan pembahasan akses antardestinasi dan membaca ulasan aslinya. Jika petunjuk arah sering menjadi kendala, saya akan menguji panduan singkat menuju pintu masuk."}</p>
    </section>}
    {slug==="studio-imam" && role?.focus==="it-support" && <section className="studio-sample">
      <h2>{en?"Deploying and troubleshooting the studio":"Penerapan dan diagnosis studio"}</h2>
      <p>{en?"The Netlify configuration uses Node.js 22 and npm run build. The release checklist starts with a direct project link and a CV download, followed by the 3D view.":"Konfigurasi Netlify memakai Node.js 22 dan npm run build. Pemeriksaan rilis dimulai dari tautan langsung studi kasus dan unduhan CV, lalu tampilan 3D."}</p>
      <h3>{en?"If the room is blank":"Jika ruangan tidak tampil"}</h3>
      <p>{en?"Check the display mode in settings. If WebGL is unavailable, use still views, then verify project navigation and the PDF download. Retry 3D when the context is restored.":"Periksa mode tampilan di pengaturan. Jika WebGL tidak tersedia, gunakan Gambar studio. Periksa kembali navigasi proyek dan unduhan PDF. Coba aktifkan 3D saat WebGL tersedia kembali."}</p>
    </section>}
    {sample && role.focus!=="digital-marketing" && !(isRanah && role.focus==="system-analyst") && <section className="studio-sample">
      <h2>{sample.title}</h2>
      <dl>{sample.rows.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    </section>}
    {(isRanah || slug==="lms-pt-inovindo") && <ProjectEvidence slug={slug} isRanah={isRanah} result={study.result} figures={scores} lang={lang} detailed/>}
    {project.metrics.length>0 && <ProjectMetrics metrics={project.metrics} lang={lang} animate/>}
    {isRanah && scores.tests && /IndoBERTweet.*BERTopic/is.test(study.result) ? <details className="reading-more"><summary>{en?"Method and source":"Metode dan sumber"}</summary>
      <p>{en?"My capstone study used Google Maps reviews. I classified sentiment with IndoBERTweet, grouped topics with BERTopic and tested the web and mobile flows with black-box and regression tests.":"Dalam tugas akhir ini saya mengolah ulasan Google Maps. Saya mengelompokkan sentimen dengan IndoBERTweet, memetakan topik dengan BERTopic, lalu menguji alur web dan aplikasi seluler dengan pengujian black box dan regresi."}</p>
      <p>{en?"For example, compare two destinations, choose a topic such as access, then read the supporting reviews before planning a trip.":"Contohnya, bandingkan dua destinasi, pilih topik seperti akses, lalu baca ulasan pendukung sebelum merencanakan kunjungan."}</p>
    </details> : study.result && <section className="case-result">
      <h2>{en?"Outcome":"Hasil"}</h2><p>{study.result}</p>
    </section>}
    {isRanah && <RanahDemo lang={lang}/>}
    <CaseMedia project={project} lang={lang} modal={t.modal}/>
    {(!isRanah || !scores.tests) && (slug!=="studio-imam" || !/framer motion/i.test(project.description)) && project.description && ![introduction,study.context,study.solution].includes(project.description) &&
      <details className="reading-more"><summary>{en?"Project description":"Deskripsi lengkap"}</summary>
        <p className="case-extra-copy">{project.description}</p>
      </details>}
    {isRanah && <ReviewPipeline lang={lang}><PipelineArt/></ReviewPipeline>}
    <CaseStory {...{project,lang,labels}} study={isRanah && /22 traveler web/i.test(study.process)?{...study,process:study.process.split(/ Pengujian dilakukan| Verified with/)[0]}:study}/>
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
