import { FiGithub, FiInstagram, FiLinkedin, FiMail, FiArrowUpRight, FiGlobe } from "react-icons/fi";
import { localizedPath } from "@/lib/portfolioRoutes.mjs";

export function SkipLink({lang,id}){
  return <a className="folio-skip" href={"#"+id}>{lang==="en"?"Skip to content":"Langsung ke isi"}</a>;
}

export function Mark(){
  return <svg className="folio-mark" aria-hidden="true" viewBox="0 0 34 36" fill="currentColor">
    <path d="M1 10 8 6v18l8 4.5V36L1 27zM11 4l6-3.5L33 10l-6.5 3.8z"/>
    <path d="m11 8 13 7.5V23l-6-3.5v6.8l-7-4zM27 17l6-3.6V27l-14 8v-6.9l8-4.6z"/>
  </svg>;
}

export function Wordmark({lang,name}){
  return <a className="folio-brand" href={localizedPath("/",lang)} aria-label={name+(lang==="en"?" · Choose view":" · Pilih tampilan")}><Mark/>{name}</a>;
}

export function Language({lang,href}){
  const en=lang==="en";
  const other=en?"id":"en";
  return <a className="folio-lang" hrefLang={other} href={href || localizedPath("/",other)}
    aria-label={en?"ID · Bahasa Indonesia":"EN · English"}><FiGlobe aria-hidden="true"/>{other.toUpperCase()}</a>;
}

const icons={linkedin:FiLinkedin,instagram:FiInstagram,github:FiGithub};
export function Socials({links,email,lang}){
  return <nav className="folio-socials" aria-label={lang==="en"?"Social links":"Media sosial"}>
    {links.filter(item=>item.href).map(({name,href,id})=>{
      const Icon=icons[name?.toLowerCase()] || FiArrowUpRight;
      return <a key={id ?? href} href={href} target="_blank" rel="noreferrer" aria-label={name} title={name}>
        <Icon aria-hidden="true"/>{Icon===FiArrowUpRight && name}
      </a>;
    })}
    {email && <a href={"mailto:"+email} aria-label="Email" title="Email"><FiMail aria-hidden="true"/></a>}
  </nav>;
}

export function Name({name}){
  const [first,...rest]=name.trim().split(/\s+/);
  const period=<span className="folio-period">.</span>;
  return <>{first}{rest.length ? <> <em>{rest.join(" ")}{period}</em></> : period}</>;
}
