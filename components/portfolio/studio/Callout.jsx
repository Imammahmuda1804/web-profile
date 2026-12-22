import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiDownload, FiList, FiMail, FiPlay } from "react-icons/fi";
import CopyEmail from "../CopyEmail";
import {Transport} from "./Player";
import Leader from "./Leader";

export default function Callout({studyOpen,projectNow,player,slideIndex,setSlide,stop,item,index,deck,lang,turn,setPanel,profile,ready,toggle,audioLabel,volume,setVolume}) {
  const Title=studyOpen?"div":"h1";
  const en=lang==="en";
  const contact=stop.source==="connect";
  const music=stop.source==="music";
  const slides=item.slides || [];
  const slide=delta=>setSlide((slideIndex+slides.length+delta)%slides.length);
  const info=item.captions?.[slideIndex] || stop.text || item.text || item.tags?.join(" · ");
  const labels={connect:["Pilihan kontak","Contact options"],monitor:["Tentang saya","About me"],about:["Baca profil","Read profile"],
    education:["Lihat riwayat","View background"],experience:["Lihat kontribusi","View contributions"],skills:["Lihat penerapan","See examples"],
    models:["Lihat proyek","View project"],cv:["Bukti terkait","Related work"]};
  const more=item.project?(en?"View case study":"Lihat studi kasus"):item.certificate?(en?"View certificate":"Lihat sertifikat")
    :labels[stop.source]?.[en?1:0] || (en?"View details":"Lihat detail");
  return <>
    <Leader/>
    <button className="world-anchor" data-point={stop.id} aria-label={(music?audioLabel:more)+" · "+item.title} onClick={music?toggle:()=>setPanel("detail")} />
    <section data-source={stop.source} className="world-note" aria-label={stop.title}>
      <i className="world-eyelet" aria-hidden="true"/>
      <div className="world-pages">
        <strong>{stop.title}</strong>
        {music && <button className="player-list" onClick={()=>setPanel("playlist")}><FiList/> Playlist</button>}
        {!music && deck.length>1 && <div>
          <button onClick={()=>turn(-1)} aria-label={en?"Previous item":"Item sebelumnya"}><FiChevronLeft/></button>
          <button onClick={()=>setPanel("list")}><FiList/><span className="sr-only">{en?"View list":"Lihat daftar"} </span>{index+1} / {deck.length}</button>
          <button onClick={()=>turn(1)} aria-label={en?"Next item":"Item berikutnya"}><FiChevronRight/></button>
        </div>}
      </div>
      <div aria-live="polite" className="world-reading">
        <div key={index}>
          <Title className="card-heading">{music?player.current.title:item.title}</Title>
          {item.meta && <p className="world-meta">{music?(player.current.local?(en?"Local track":"Lagu lokal"):player.current.meta):item.meta}</p>}
          {info && <p className="world-excerpt">{info}</p>}
        </div>
      </div>
      {contact && item.linkedin && <button className="all-links" onClick={()=>setPanel("detail")}>{en?"All contact options":"Semua kontak"} <FiArrowUpRight/></button>}
      {slides.length>1 && <div className="project-slides" role="group" aria-label={en?"Project images":"Gambar proyek"} onKeyDown={event=>{
        if(event.key==="ArrowLeft" || event.key==="ArrowRight"){event.preventDefault();slide(event.key==="ArrowRight"?1:-1);}
      }}>
        <button aria-label={en?"Previous image":"Gambar sebelumnya"} onClick={()=>slide(-1)}><FiChevronLeft/></button>
        <span aria-live="polite">{en?"Slide":"Gambar"} {slideIndex+1} / {slides.length}</span>
        <button aria-label={en?"Next image":"Gambar berikutnya"} onClick={()=>slide(1)}><FiChevronRight/></button>
      </div>}
      {music && <Transport {...{player,en}}/>}
      {music && <label className="world-volume">Volume<input type="range" min="0" max="100" value={volume} onChange={e=>setVolume(e.target.valueAsNumber)}/><output>{volume}%</output></label>}
      {!music && <div className="world-actions">
        {item.url?<><a className="world-cta" download data-role={item.role} href={item.url}><FiDownload/>{en?"Download CV":"Unduh CV"}</a>
            <button className="world-cta" onClick={()=>setPanel("detail")}>{item.examples.length || item.credential>=0?more:en?"CV details":"Detail CV"}</button></>:
          contact?<a className="world-cta" href={"mailto:"+profile.email}><FiMail/>{en?"Send email":"Kirim email"}</a>:
          <button className="world-cta" onClick={()=>setPanel("detail")}>{more}<FiArrowUpRight className="world-open"/></button>}
        {stop.source==="models" && item.project?.links.demo && <a className="world-cta" href={item.project.links.demo} target="_blank" rel="noreferrer">
          {en?"Visit site":"Buka situs"}<FiArrowUpRight/></a>}
        {projectNow && stop.source==="portofolio" && <button className="world-cta" onClick={projectNow}><FiPlay/>{en?"View images":"Lihat gambar"}</button>}
        {contact && <>{item.linkedin?<a className="world-cta" href={item.linkedin} target="_blank" rel="noreferrer">LinkedIn <FiArrowUpRight/></a>:
          <button className="world-cta" onClick={()=>setPanel("detail")}>{en?"Social links":"Media sosial"}</button>}
          <CopyEmail email={profile.email} lang={lang}/></>}
        {stop.source==="laptop" && item.project?.links.repo && <a className="world-cta" target="_blank" rel="noreferrer" href={item.project.links.repo}>GitHub <FiArrowUpRight className="world-open"/></a>}
      </div>}
      {!ready && <span className="sr-only">{en?"Studio still":"Gambar studio"}</span>}
    </section>
  </>;
}
