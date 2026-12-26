import Image from "next/image";
import { FiArrowDown, FiArrowRight, FiArrowUp, FiArrowUpRight, FiBox, FiCheck, FiDownload, FiFileText, FiMapPin, FiPlus, FiSliders } from "react-icons/fi";
import { professionalUrl, studioUrl, studyUrl, summaryUrl } from "@/lib/portfolioRoutes.mjs";
import { readingView } from "@/lib/readingView.mjs";
import { projectCover } from "@/lib/projectModel.mjs";
import { evidenceTarget, evidenceUrl, nextWork, projectMeta, references, relatedProjects, sameText, sectionOrder, workLine } from "@/lib/professional.mjs";
import { CopyEmail, Disclosure, ReadingPage, SectionNavigation, WithPreview } from "./ReadingControls";
import { Wordmark, Language, Mark, Name, SkipLink, Socials } from "./ViewLinks";
import ProjectFile from "../studio/ProjectFile";

function FocusPicker({roles,role,lang,project}){
  const en=lang==="en";
  if(!roles.length)return null;
  return <Disclosure className="pro-focus" icon={<FiSliders/>}
    label={role ? (en?"Application focus · ":"Fokus lamaran · ")+role.title : en?"View by role":"Lihat sesuai posisi"}>
    <a href={professionalUrl(lang,null,project)} aria-current={!role?"page":undefined}>{en?"All roles":"Semua posisi"}{!role && <FiCheck/>}</a>
    {roles.map(item=><a key={item.key} href={professionalUrl(lang,item.role,project)} data-focus-id={item.role}
      aria-current={role===item?"page":undefined}>{item.title}{role===item && <FiCheck/>}</a>)}
  </Disclosure>;
}

function Hero({model,lang,roles}){
  const en=lang==="en";
  const {profile,decks,role,work,localized,links}=model;
  const opening=role?.opening || decks.home[0].background || decks.monitor[0].text;
  const field=role?.text && !sameText(role.text,opening)?role.text.trim().replace(/\.$/,""):decks.home[0].field;
  const lead=links[0];
  const primary={
    certifications:["#cert-",en?"Certificate":"Lihat sertifikat"],
    experience:["#job-",en?"Experience":"Pengalaman"],
    skills:["#skill-",en?"Skills":"Keahlian"],
  }[lead?.source];
  const target=evidenceTarget(lead?.card.project,role,lang);
  const link=primary?primary[0]+encodeURIComponent(lead.card.key):
    lead?.card.project?evidenceUrl(lead.card.project,role,lang,target?.key):work.length?"#projects":"#contact";
  const action=target && (target.key==="design"?(en?"View diagrams":"Lihat rancangan"):
    role.focus==="quality-assurance" && target.custom && target.value.kind==="details"?(en?"View test case":"Lihat contoh uji"):(en?"View work sample":"Lihat bukti kerja"));
  const title=action || primary?.[1] || (lead?(en?"View case":"Studi kasus"):work.length?(en?"View projects":"Lihat proyek"):(en?"Contact me":"Hubungi saya"));
  return <section className="pro-hero" data-enter="">
    <div className="wrap folio-wrap">
      <div className="hero-text">
    <div className="pro-bio">
      <FocusPicker {...{roles,role,lang}}/>
      <h1>
        <span className="pro-signature">
          <span className="pro-name"><Name name={profile.name}/></span>
          <svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
            <path d="M5 18 C94 4 258 1 387 8 Q402 9 382 11 Q292 13 235 19" />
          </svg>
        </span>{" "}
        <span className="pro-field">{field}</span>
      </h1>
      <p className="pro-opening">{opening}</p>
      <div className="pro-actions">
        {(lead || work.length>0 || model.visible("connect")) &&
          <a href={link} className="folio-button">{title}{link.startsWith("#")?<FiArrowDown/>:<FiArrowUpRight/>}</a>}
        {roles.length>0 && <a href={role?.url || "#cv"} download={role?true:undefined} data-role={role?.role} className="folio-button secondary">
          <FiDownload/>{role?(en?"Download CV":"Unduh CV"):(en?"Choose a CV":"Pilih CV")}</a>}
      </div>
      {role?.proofUrl && <a className="pro-inline" href={role.proofUrl} target="_blank" rel="noreferrer">
        {role.proofLabel || (en?"Supporting document":"Dokumen pendukung")} <FiArrowUpRight/></a>}
    </div>
    <div className="pro-portrait">
      <div className="portrait-frame">
        {profile.photo?<Image src={profile.photo} alt={profile.name} fill sizes="(max-width:720px) 90vw, 608px" loading="eager" fetchPriority="high"/>:<Mark/>}
        <span className="portrait-shutter" aria-hidden="true"/>
      </div>
      <div className="pro-meta">
        {profile.location && <span><FiMapPin/>{profile.location}</span>}
        {localized.studio?.available && <span className="pro-open">{en?"Open to work":"Terbuka untuk peluang kerja"}</span>}
      </div>
    </div>
      </div>
    </div>
  </section>;
}

function Work({work,lang,role}){
  const en=lang==="en";
  const examples=work.map(card=>{
    const {project,image,title}=card;
    const cover=projectCover(project);
    return {title,image,alt:cover?.alt,position:cover?.position,href:professionalUrl(lang,role?.role,project)};
  });
  return <section className="pro-section" id="projects">
    <div className="pro-stage"><div className="wrap folio-wrap">
      <h2>{en?"Projects":"Proyek"} <sup aria-hidden="true">{String(work.length).padStart(2,"0")}</sup></h2>
      <WithPreview examples={examples} projects>
        {work.map(({project,key,title,image},i)=>{
          const meta=projectMeta(project,lang);
          return <a key={key} data-example={i} id={"work-"+project.slug} className="pro-work" href={examples[i].href}>
            {image && <div className="pro-cover"><Image src={image} style={imagePosition(examples[i].position)} alt={examples[i].alt || ""} fill sizes="(max-width:720px) 92vw, 1px"/></div>}
            <div className="pro-work-name"><strong>{title}</strong><FiArrowUpRight/></div>
            {meta && <small className="pro-context">{meta}</small>}
            <p>{workLine(project,role,lang)}</p>
          </a>;
        })}
      </WithPreview>
    </div></div>
  </section>;
}

function imagePosition(position){
  return position?{objectFit:"cover",objectPosition:position[0]+"% "+position[1]+"%"}:undefined;
}

function Related({links}){
  return links.map(({title,href})=><a className="pro-inline" key={href} href={href}>{title}<FiArrowUpRight aria-hidden="true"/></a>);
}

function Experience({items,lang,role,work}){
  return <section className="pro-section" id="experience">
    <div className="wrap folio-wrap">
      <h2>{lang==="en"?"Experience":"Pengalaman"}</h2>
      <div className="pro-history">
        <span className="pro-history-line" aria-hidden="true"/>
        {items.map(item=><article key={item.key} id={"job-"+item.key} className="pro-job" data-photo={!!item.image}>
          <span className="pro-job-dot" aria-hidden="true"/>
          <div>
            <strong>{item.title}</strong><small>{item.meta}</small>
            {item.text && <p>{item.text}</p>}
            {item.contribution && <p>{item.contribution}</p>}
            {item.notes?.length>0 && <ul>{item.notes.filter(n=>n!==item.text).map((n,i)=><li key={i}>{n}</li>)}</ul>}
            <Related links={relatedProjects(work,"experience",item.key,role,lang)}/>
          </div>
          {item.image && <a href={item.image} target="_blank" rel="noreferrer">
            <Image fill src={item.image} sizes="(max-width:720px) 92vw, 560px" alt={item.title+" · "+item.meta}/></a>}
        </article>)}
      </div>
    </div>
  </section>;
}

function Skills({items,lang,role,work}){
  const related=items.map(item=>item.examples.filter(c=>work.some(w=>w.key===c.key)));
  const url=(card,i)=>evidenceUrl(card.project,role,lang,references(card.project,"skill",items[i].key)?.block);
  const examples=related.map((links,i)=>{
    const card=links.find(c=>c.image);
    return card?{title:card.title,image:card.image,alt:projectCover(card.project)?.alt,
      position:projectCover(card.project)?.position,href:url(card,i)}:null;
  });
  return <section className="pro-section" id="skills">
    <div className="wrap folio-wrap">
      <h2>{lang==="en"?"Skills":"Keahlian"}</h2>
      <WithPreview examples={examples}>
        {items.map((item,i)=><details key={item.key} id={"skill-"+item.key} className="pro-skill" name="skills"
          data-example={i} suppressHydrationWarning open={i===0}>
          <summary><span>{item.title}</span><FiPlus aria-hidden="true"/></summary>
          {(item.application || item.text) && <p>{item.application || item.text}</p>}
          {item.tags.length>0 && <p className="pro-tags">{item.tags.join(" · ")}</p>}
          {related[i].map(c=>
            <a key={c.key} className="pro-inline" href={url(c,i)}>{c.title}<FiArrowUpRight/></a>)}
        </details>)}
      </WithPreview>
    </div>
  </section>;
}

function Credentials({education,certificates,lang,work,role}){
  const en=lang==="en";
  const pictures=certificates.filter(c=>c.image);
  return <section className="pro-section" id="credentials">
    <div className="wrap folio-wrap">
      <h2>{education.length && certificates.length?(en?"Education & certifications":"Pendidikan & sertifikasi"):
        education.length?(en?"Education":"Pendidikan"):(en?"Certifications":"Sertifikasi")}</h2>
      <div className="pro-columns" data-visual={!!pictures.length}>
        <div>
          {education.map(({title,text,meta,source,key})=><article key={source+key} id={source+"-"+key}>
            <strong>{title}</strong><small>{meta}</small>{text && <p>{text}</p>}
            <Related links={relatedProjects(work,source,key,role,lang)}/>
          </article>)}
          {certificates.map(({key,certificate,text,image})=><article key={key} id={"cert-"+key}>
            <strong>{certificate.name}</strong><p>{text}</p>
            <Related links={relatedProjects(work,"certificate",key,role,lang)}/>
            {(certificate.certificateUrl || image) && <a href={certificate.certificateUrl || image} target="_blank" rel="noreferrer" className="pro-inline">
              {en?"View certificate":"Buka sertifikat"} <FiArrowUpRight/></a>}
          </article>)}
        </div>
        {!!pictures.length && <div className="pro-papers">{pictures.map(({key,image,certificate})=>
          <a key={key} href={image} target="_blank" rel="noreferrer" className="pro-certificate">
            <Image src={image} alt={certificate.name} fill sizes="(max-width:720px) 92vw, 540px"/>
          </a>)}</div>}
      </div>
    </div>
  </section>;
}

function Documents({roles,role,lang}){
  const en=lang==="en";
  const rows=role?[role,...roles.filter(item=>item!==role)]:roles;
  return <div id="cv" className="pro-columns" data-visual="true">
    <div>
      <h2>{en?"Download CV":"Unduh CV"}</h2>
      {rows.map(doc=><a className="pro-document" href={doc.url} data-role={doc.role} key={doc.key} download>
        <span>{doc.title}<small>{["PDF",doc.fileInfo].filter(Boolean).join(" · ")}</small></span>
        <FiDownload/></a>)}
      <a className="folio-button" href={summaryUrl(lang,role?.role)}><FiFileText/>{en?"Print summary":"Cetak ringkasan"}</a>
    </div>
    <a className="pro-printer" href={studioUrl(lang,role?.role)+"#cv"}>
      <Image src="/studio/cv.webp" width={800} height={800} sizes="(max-width:720px) 92vw, 560px" alt=""/>
      <span>{en?"Open the studio printer":"Buka printer di studio"} <FiArrowUpRight/></span>
    </a>
  </div>;
}

export default function Professional({data,lang,focus,initialProject,preview=false}){
  const en=lang==="en",other=en?"id":"en";
  const model=readingView(data,lang,focus,initialProject);
  const {profile,localized,decks,role,work,current,visible}=model;
  const home=professionalUrl(lang,role?.role);
  const studio=current?studyUrl(current.project,lang,role?.role):studioUrl(lang,role?.role);
  const roles=visible("cv")?decks.cv:[];
  const experience=visible("experience")?decks.experience:[];
  const skills=visible("skills")?decks.skills:[];
  const education=visible("education")?decks.education.filter(row=>
    !experience.some(job=>job.key===row.exchangeKey || (!row.text && job.meta.includes(row.title)))):[];
  const certificates=visible("certifications")?decks.certifications:[];
  const next=current && nextWork(work,current,role);
  const order=sectionOrder(role);
  const groups={
    projects:work.length>0 && <Work key="projects" {...{work,lang,role}}/>,
    experience:experience.length>0 && <Experience key="experience" items={experience} {...{lang,role,work}}/>,
    skills:skills.length>0 && <Skills key="skills" items={skills} {...{lang,role,work}}/>,
    credentials:!!(education.length || certificates.length) && <Credentials key="credentials" {...{education,certificates,lang,work,role}}/>,
  };
  const nav=[[work.length,"projects",en?"Projects":"Proyek"],[experience.length,"experience",en?"Experience":"Pengalaman"],
    [skills.length,"skills",en?"Skills":"Keahlian"],
    [education.length || certificates.length,"credentials",education.length?(en?"Education":"Pendidikan"):(en?"Certifications":"Sertifikasi")],
    [roles.length,"cv","CV"],[visible("connect"),"contact",en?"Contact":"Kontak"]]
    .filter(([show])=>show).map(([,id,title])=>({id,title}));
  const sequence=[...order,"cv","contact"];
  nav.sort((a,b)=>sequence.indexOf(a.id)-sequence.indexOf(b.id));
  const related=current && [
    ...experience.map(item=>["experience",item,"job"]),
    ...education.map(item=>[item.source,item,item.source]),
    ...certificates.map(item=>["certificate",item,"cert"]),
    ...skills.filter(item=>item.examples.some(c=>c.key===current.key)).map(item=>["skill",item,"skill"]),
  ].flatMap(([source,item,prefix])=>source==="skill" || references(current.project,source,item.key)
    ?[{href:home+"#"+prefix+"-"+encodeURIComponent(item.key),title:item.title}]:[]);
  const {slug,links}=current?.project || {};
  const selectedRole=role?{role:role.role,title:role.title,focus:role.focus,url:role.url}:null;
  return <ReadingPage preview={preview} focused={!!role} project={current && {slug,links}}>
    <SkipLink lang={lang} id={current?"case-content":"profile"}/>
    <header className="pro-head nav">
      <div className="wrap folio-wrap folio-header">
        <Wordmark name={profile.name} lang={lang}/>
        <SectionNavigation items={nav} home={current?home:""} lang={lang}>
        <Language lang={lang} href={professionalUrl(other,role?.role,current?.project)}/>
        <a className="folio-button" href={studio}><FiBox/>{en?"3D Studio":"Studio 3D"}</a>
        </SectionNavigation>
      </div>
      {current && <span className="reading-progress" aria-hidden="true"/>}
    </header>
    {current?<main id="case-content" tabIndex={-1} className="folio-wrap world-file pro-file">
      <div className="case-topline">
        <a className="pro-inline" data-return-work="" href={home+"#work-"+slug}><FiArrowRight className="rotate-180"/>{en?"All projects":"Semua proyek"}</a>
        <FocusPicker {...{roles,role,lang}} project={current.project}/>
      </div>
      <ProjectFile key={current.project.slug+"-"+focus} professional project={current.project} role={selectedRole} lang={lang} cvHref={roles.length?home+"#cv":undefined}
        email={visible("connect")?profile.email:undefined} next={next && {title:next.title}}
        related={related} nextHref={next && professionalUrl(lang,role?.role,next.project)}/>
    </main>:<main id="profile" tabIndex={-1}>
      <Hero {...{model,lang,roles}}/>
      {order.map(id=>groups[id])}
    </main>}
    <footer className="pro-end closing">
      <div className="wrap folio-wrap">
        <div className="pro-closing">
        {!current && !!roles.length && <Documents {...{roles,role,lang}}/>}
        <div id="contact">
        {visible("connect") && <><p>{en?"Get in touch":"Hubungi saya"}</p>
          <a href={"mailto:"+profile.email+(role?"?subject="+encodeURIComponent((en?"Opportunity · ":"Kesempatan kerja · ")+role.title):"")} className="pro-email"><span>{profile.email}</span><FiArrowUpRight/></a>
          <CopyEmail email={profile.email} lang={lang}/>
          <Socials links={localized.socialLinks} lang={lang}/></>}
        </div>
        </div>
        <div className="pro-end-nav">
          <Wordmark name={profile.name} lang={lang}/>
          <a href={current?home:"#profile"}>{current?(en?"Profile":"Profil"):(en?"Back to top":"Ke atas")}<FiArrowUp/></a>
        </div>
      </div>
    </footer>
  </ReadingPage>;
}
