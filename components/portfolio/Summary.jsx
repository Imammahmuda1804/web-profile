import { getLocalizedData } from "@/data/translations";
import { normalizeProjects } from "@/lib/projectModel.mjs";
import { makeDecks,studioSettings,itinerary } from "@/lib/studioTour.mjs";
import { focusDecks,focusQuery } from "@/lib/guidedTour.mjs";
import { roleEvidence } from "@/lib/studioEvidence.mjs";
import { localizedPath,studyUrl,projectSlug,summaryUrl } from "@/lib/portfolioRoutes.mjs";

export default function Summary({data,lang,focus,initialProject}){
  const en=lang==="en",other=en?"id":"en";
  const localized=getLocalizedData(data,lang);
  const {profile,featuredProjectSlugs}=localized;
  const projects=normalizeProjects(localized.projects,featuredProjectSlugs,lang);
  const base=makeDecks({...localized,projects},lang);
  const stops=itinerary(studioSettings(data.studio),base,lang);
  const visible=key=>stops.some(s=>s.source===key);
  const role=visible("cv") && base.cv.find(c=>String(c.role)===focus);
  const decks=focusDecks(base,role);
  const links=role?roleEvidence(role,decks).filter(link=>visible(link.source)):[];
  const experience=links.find(l=>l.source==="experience")?.card || decks.experience[0];
  const work=visible("portofolio")?decks.portofolio:[];
  const current=work.find(c=>projectSlug(c.project)===initialProject);
  const evidence=[...links.filter(l=>["certifications","portofolio"].includes(l.source))
    .map(l=>l.source==="portofolio"?work.find(c=>c.key===l.card.key):l.card).filter(Boolean),...work]
    .filter((card,i,all)=>all.findIndex(c=>c.key===card.key)===i);
  const otherUrl=current?.project?studyUrl(current.project,other,role?.role)+(role?"&":"?")+"view=summary":summaryUrl(other,role?.role);
  return <main className="paper-summary" lang={lang}>
    <nav><a href={current?studyUrl(current.project,lang,role?.role):localizedPath("/",lang)+focusQuery(false,role)}>{en?"Open studio":"Buka studio"}</a>
      <a href={localizedPath("/",lang)+"?view=still"+(role?"&focus="+encodeURIComponent(role.role):"")}>{en?"Still views":"Gambar studio"}</a><a href={otherUrl} hrefLang={other}>{other.toUpperCase()}</a></nav>
    <header><p>{role?.title || decks.home[0].field}</p><h1>{profile.name}</h1>
      <p>{role?.opening || decks.home[0].background || decks.monitor[0].text}</p>
      {visible("connect") && <a href={"mailto:"+profile.email}>{profile.email}</a>}
    </header>
    {current?<section><h2>{current.title}</h2><p>{current.project.summary}</p>
      {current.project.role && current.project.role!==current.project.caseStudy?.role && <strong>{current.project.role}</strong>}
      {["role","solution","result"].map(k=>current.project.caseStudy?.[k] && <p key={k}>{current.project.caseStudy[k]}</p>)}
      {current.project.links.repo && <a href={current.project.links.repo}>{current.project.links.backend?"Frontend":"GitHub"}</a>}
      {current.project.links.backend && <a href={current.project.links.backend}>Backend</a>}
      {current.project.links.demo && <a href={current.project.links.demo}>{en?"Open website":"Buka situs"}</a>}
      <a href={summaryUrl(lang,role?.role)}>{en?"All work":"Semua proyek"}</a>
    </section>:<>
      {visible("experience") && experience && <section><h2>{experience.title}</h2><strong>{experience.meta}</strong><p>{experience.text}</p></section>}
      {evidence.length>0 && <section><h2>{en?"Selected work":"Bukti kerja"}</h2>
        {evidence.slice(0,role?2:3).map(card=><article key={card.key}>
          {card.project?<a href={studyUrl(card.project,lang,role?.role)+(role?"&":"?")+"view=summary"}>{card.title}</a>:
            card.certificate?.certificateUrl?<a href={card.certificate.certificateUrl}>{card.title}</a>:<strong>{card.title}</strong>}
          <p>{card.text===role?.opening?card.project?.summary:card.text}</p></article>)}
      </section>}
    </>}
    {visible("cv") && <section><h2>{en?"Download CV":"Unduh CV"}</h2>
      {(role?[role]:decks.cv).map(c=><a key={c.key} download href={c.url}>{c.title} · PDF {c.fileInfo}</a>)}
      {role && <a href={summaryUrl(lang)}>{en?"All roles":"Semua posisi"}</a>}
    </section>}
  </main>;
}
