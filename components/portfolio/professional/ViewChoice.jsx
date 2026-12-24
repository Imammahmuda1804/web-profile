import Image from "next/image";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";
import { professionalUrl, studioUrl } from "@/lib/portfolioRoutes.mjs";
import { Language, Mark, Name, SkipLink, Socials, Wordmark } from "./ViewLinks";
import LegacyFragment from "./LegacyFragment";

function PagePreview({profile,en}){
  return <div className="mode-browser" aria-hidden="true">
    <div className="mode-bar"><i/><i/><i/></div>
    <div className="mode-nav"><Mark/>{profile.name}<span>{en?"Projects":"Proyek"}</span><span>{en?"Experience":"Pengalaman"}</span><span>{en?"Contact":"Kontak"}</span></div>
    <div className="mode-page">
      <div>
        <strong><Name name={profile.name}/></strong>
        <i/><i/><i/>
        <span>{en?"View projects":"Lihat proyek"} <FiArrowUpRight/></span>
      </div>
      <div className="mode-photo">
        {profile.photo?<Image src={profile.photo} fill sizes="(max-width:700px) 34vw, 210px" alt="" loading="eager"/>:<Mark/>}
      </div>
    </div>
  </div>;
}

export default function ViewChoice({lang,profile,socialLinks,contact}){
  const en=lang==="en";
  return <div className="folio entry">
    <SkipLink lang={lang} id="choose"/>
    <LegacyFragment/>
    <header className="folio-wrap folio-header">
      <Wordmark name={profile.name} lang={lang}/>
      <Language lang={lang}/>
      {contact && profile.email && <a href={"mailto:"+profile.email} className="folio-button">{en?"Contact me":"Hubungi saya"} <FiArrowUpRight/></a>}
    </header>
    <main className="folio-wrap entry-main" id="choose" tabIndex={-1} data-enter="">
      <h1>{en?"Choose your ":"Pilih "}<em>{en?"view":"tampilan"}</em><span className="folio-period">.</span></h1>
      <div className="entry-options">
        <a href={professionalUrl(lang)} className="mode-card mode-work">
          <div className="mode-copy">
            <h2>{en?"Professional":"Profesional"}</h2>
            <p>{en?"Browse my projects, experience and CV.":"Lihat proyek, pengalaman, dan CV."}</p>
          </div>
          <span className="mode-arrow"><FiArrowUpRight/></span>
          <div className="mode-art"><PagePreview profile={profile} en={en}/></div>
        </a>
        <a href={studioUrl(lang)} className="mode-card mode-room">
          <div className="mode-copy">
            <h2>{en?"3D Studio":"Studio 3D"}</h2>
            <p>{en?"Explore my interactive workspace.":"Jelajahi ruang kerja interaktif saya."}</p>
          </div>
          <span className="mode-arrow"><FiArrowUpRight/></span>
          <div className="mode-art" aria-hidden="true">
            <Image className="mode-model" alt="" src="/studio/day.webp?v=26" width={1320} height={1320} unoptimized loading="eager"/>
          </div>
        </a>
      </div>
    </main>
    <footer className="folio-wrap entry-foot">
      {profile.location && <span><FiMapPin/>{profile.location}</span>}
      {contact && <Socials links={socialLinks} lang={lang}/>}
    </footer>
  </div>;
}
