import { useLayoutEffect, useRef, useState } from "react";
import { summaryUrl,studyUrl } from "@/lib/portfolioRoutes.mjs";
import { roleEvidence, skillEvidence, proofSummary } from "@/lib/studioEvidence.mjs";
import { visualStyles, weatherOptions } from "@/lib/studioStyles.mjs";
import Image from "next/image";
import dynamic from "next/dynamic";
import { albumPhotos, collection, isIllustration } from "@/lib/studioCollection.mjs";
import { Album, Newspaper } from "./StudioPrints";
import { Mixer, Playlist } from "./Player";
import { FiCheck, FiLock, FiArrowLeft, FiArrowUpRight, FiArrowRight, FiX, FiDownload } from "react-icons/fi";
import { projectCategories } from "@/lib/projectModel.mjs";
import { stations, moods } from "@/lib/studioTour.mjs";
import CertificateZoom from "../credentials/CertificateZoom";
import CopyEmail from "../CopyEmail";
import ProjectFile from "./ProjectFile";

const PortraitGallery=dynamic(()=>import("../hero/PortraitGallery"));

function Archive({stop,deck,lang,navigate,quick,archive}) {
  const [query,setQuery]=useState(archive?.query || "");
  const [category,setCategory]=useState(archive?.category || "");
  const en=lang==="en";
  const categories=Object.keys(projectCategories).filter(key=>deck.some(c=>c.project?.categories.includes(key)));
  const visible=deck.map((item,i)=>({item,i})).filter(({item})=>
    (!category || item.project?.categories.includes(category)) &&
    [item.title,item.meta,item.text,...(item.tags||[])].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  return <>
    {(stop.source!=="cv" || deck.length>6) && <div className="world-filter">
      <label>{en?"Search":"Cari"}<input type="search" value={query} onChange={e=>setQuery(e.target.value)} /></label>
      {categories.length>1 && <label>{en?"Category":"Kategori"}<select value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">{en?"All categories":"Semua kategori"}</option>
        {categories.map(key=><option key={key} value={key}>{projectCategories[key][lang]}</option>)}
      </select></label>}
    </div>}
    {stop.source==="cv" && <p className="cv-instruction">{en?"Choose a role to see related work, or download its PDF directly.":"Pilih posisi untuk melihat bukti kerja, atau langsung unduh PDF."}</p>}
    <div className="world-directory">
      {visible.map(({item,i})=>stop.source==="cv"?<div key={item.key} className="cv-choice">
        <button onClick={()=>navigate(stop.id,i,"detail")}><span>{item.title}<small>{[item.fileInfo,en?"View evidence":"Lihat bukti"].filter(Boolean).join(" · ")}</small></span><FiArrowRight/></button>
        <a href={item.url} download data-role={item.role} aria-label={(en?"Download CV for ":"Unduh CV ")+item.title}><FiDownload/> PDF</a>
      </div>:<button key={i} data-row={i} onClick={e=>navigate(stop.id,i,quick || item.project?"detail":"",false,
        {query,category,index:i,scroll:e.currentTarget.closest("dialog").scrollTop})}>
        <span>{item.title}<small>{item.url?item.text:item.meta}</small></span><FiArrowRight/>
      </button>)}
      {!visible.length && <p>{en?"No matches. Try a different keyword.":"Tidak ada hasil. Coba kata lain."}</p>}
    </div>
  </>;
}

function Styles({controls,en}){
  const {styleId,chooseStyle,unlocked,audio,syncMusic,toggleSync}=controls;
  return <div className="style-catalog">
    {Object.entries(visualStyles).map(([key,style],i)=>{
      const locked=key==="match" && !unlocked;
      return <button type="button" key={key} aria-pressed={styleId===key} disabled={locked}
        onClick={()=>chooseStyle(key)}>
        <span className="style-chip" style={{"--key":style.swatch[0],"--rim":style.swatch[1]}} aria-hidden="true"/>
        <span>{style.name}<small>{locked?(en?"Find the No. 10 shirt on the chair":"Temukan jersey nomor 10 di kursi"):style[en?"en":"id"]}</small>
          {!locked && audio && <small>{controls.player.playlist.find(song=>song.id===style.song)?.title || "Jendela Sore"}</small>}</span>
        {locked?<FiLock/>:key===styleId?<FiCheck/>:<em>0{i+1}</em>}
      </button>;
    })}
    {audio && <label><input type="checkbox" checked={syncMusic} onChange={toggleSync}/>
      {en?"Match music to style":"Sesuaikan lagu dengan gaya visual"}</label>}
  </div>;
}

function Notebook({en,controls}){
  const {pages,inspect,instant,player}=controls;
  const first={CampTicket:"ticket",GoldenBall:"football",Scarf:"football",Crest:"football"}[inspect];
  const [index,setIndex]=useState(Math.max(0,pages.findIndex(p=>p.key===first)));
  const touch=useRef(null);
  const page=pages[index];
  function turn(delta){
    if(!pages[index+delta])return;
    player.play("paper");
    setIndex(index+delta);
  }
  if(!page)return null;
  return <div className="notebook" data-turn={!instant} onKeyDown={e=>{
    if(e.key==="ArrowRight" || e.key==="ArrowLeft"){e.preventDefault();turn(e.key==="ArrowRight"?1:-1);}
  }}>
    <article key={page.key} aria-live="polite" onTouchStart={e=>{touch.current=e.touches.length===1?e.touches[0]:null;}}
      onTouchEnd={e=>{
        if(!touch.current)return;
        const dx=touch.current.clientX-e.changedTouches[0].clientX;
        if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(touch.current.clientY-e.changedTouches[0].clientY))turn(Math.sign(dx));
        touch.current=null;
      }}><small>STUDIO IMAM &nbsp; / &nbsp; 0{index+1}</small>
      <h3>{page.label}</h3><p>{page.body}</p>
    </article>
    <div className="album-pages">
      <button aria-label={en?"Previous note":"Catatan sebelumnya"} disabled={!index} onClick={()=>turn(-1)}><FiArrowLeft/></button>
      {index+1} / {pages.length}
      <button aria-label={en?"Next note":"Catatan berikutnya"} disabled={index===pages.length-1} onClick={()=>turn(1)}><FiArrowRight/></button>
    </div>
  </div>;
}

function Atmosphere({en,controls}) {
  const {mood,lighting,automatic,weatherChoice,weather,changeWeather,reduced,paused,pauseMotion,audio}=controls;
  const locale=en?1:0;
  return <div className="world-preferences">
    {controls.roomStatus==="ready" && <button className="open-styles" onClick={()=>controls.openPanel("styles")}>
      <span>{en?"Visual style":"Gaya visual"}</span><strong>{visualStyles[controls.styleId].name}</strong><FiArrowRight/></button>}
    <div className="studio-outside">
      <label><span>{en?"Lighting":"Pencahayaan"}{automatic && " · "+moods[mood][locale]}</span>
        <select value={automatic || mood} onChange={e=>lighting(e.target.value)}>
          <option value="local">{en?"Local time":"Waktu setempat"}</option>
          <option value="padang">{en?"Padang time (UTC+7)":"Waktu Padang (WIB)"}</option>
          {Object.entries(moods).map(([key,labels])=><option key={key} value={key}>{labels[locale]}</option>)}
        </select>
      </label>
      <label>{en?"Weather":"Cuaca"}
        <select value={weatherChoice} onChange={e=>changeWeather(e.target.value)}>
          {Object.entries(weatherOptions).map(([key,labels])=><option key={key} value={key}>
            {labels[locale]}{key==="auto" && weatherChoice==="auto"?" · "+weatherOptions[weather][locale]:""}
          </option>)}
        </select>
      </label>
    </div>
    <label><input type="checkbox" checked={controls.lamp} onChange={()=>controls.setLamp(!controls.lamp)}/>{en?"Desk lamp":"Lampu meja"}</label>
    {audio && <label><input type="checkbox" checked={controls.player.muted} onChange={()=>controls.player.setMuted(!controls.player.muted)}/>
      {en?"Mute all sounds":"Bisukan semua suara"} (M)</label>}
    {audio && <Mixer {...{en,controls}}/>}
    <label className="studio-quality">{en?"Render quality":"Kualitas tampilan"}<select value={controls.quality} onChange={e=>controls.changeQuality(e.target.value)}>
      <option value="auto">{en?"Automatic":"Otomatis"}</option><option value="low">{en?"Lightweight":"Ringan"}</option>
      <option value="still">{en?"Still views":"Gambar studio"}</option><option value="high">{en?"High":"Tinggi"}</option>
    </select></label>
    {controls.roomStatus==="still" && <p>{en?"Still views are active. Choose Automatic to load 3D.":"Gambar studio aktif. Pilih Otomatis untuk memuat 3D."}</p>}
    {controls.roomStatus==="fallback" && <p role="status">{en?"Using still views while WebGL is unavailable.":"Studio menampilkan gambar statis selama WebGL belum tersedia."} <button onClick={controls.retry}>{en?"Try again":"Coba lagi"}</button></p>}
    <div>
      <label><input type="checkbox" checked={reduced || paused} onChange={pauseMotion} disabled={reduced}
        aria-describedby={paused && !reduced?"motion-note":undefined}/>
        {reduced?(en?"Motion reduced by device":"Gerak dibatasi oleh perangkat"):(en?"Pause motion":"Jeda animasi")}</label>
      {paused && !reduced && <p id="motion-note">{en?"Scrolling jumps straight to each object. Uncheck to restore camera movement."
        :"Saat digulir, kamera langsung berpindah ke objek berikutnya. Hilangkan centang untuk mengembalikan gerakan kamera."}</p>}
    </div>
  </div>;
}

function QuickAccess({stops,stop,en,navigate,decks,controls}) {
  function shortcut(source) {
    const target=stops.find(s=>s.source===source);
    if(!target)return null;
    if(source==="cv" && controls.cvDownload)return <div className="focus-download" key="cv">{controls.cvDownload}</div>;
    const action=source==="music"?"playlist":source==="models"?"":source==="cv"?"quick":
      source==="connect" || decks[source].length===1?"detail":"quick";
    return <button key={source} onClick={()=>navigate(target.id,undefined,action)}>{target.title}<FiArrowRight/></button>;
  }
  return <>
    {controls.roleButton}
    {controls.role && controls.cvStop && <button className="role-contact" onClick={()=>navigate(controls.cvStop.id,decks.cv.indexOf(controls.role),"detail")}>{en?"View evidence":"Lihat bukti"} · {controls.role.title}<FiArrowRight/></button>}
    <nav className="world-directory" aria-label={en?"Portfolio":"Portofolio"}>
      {!controls.preview && <a className="summary-shortcut" href={summaryUrl(en?"en":"id",controls.role?.role)}>{en?"Read summary":"Baca ringkasan"}<FiArrowRight/></a>}
      {["portofolio","experience","skills","education","certifications","cv","connect"].map(shortcut)}
    </nav>
    <details className="world-objects"><summary>Studio</summary>
    <nav className="world-directory" aria-label="Studio">
      {["models","music"].map(shortcut)}
      <button onClick={()=>controls.openPanel("atmosphere")}>{en?"Studio settings":"Pengaturan studio"}<FiArrowRight/></button>
      {controls.roomStatus==="ready" && <button onClick={controls.enterCinema}>{en?"Hide controls":"Sembunyikan antarmuka"}<FiArrowRight/></button>}
      {controls.roomStatus==="ready" && <button onClick={()=>controls.openPanel("styles")}>{en?"Visual style":"Gaya visual"}<FiArrowRight/></button>}
      {controls.pages.length>0 && <button onClick={()=>controls.openPanel("notes")}>After Hours<FiArrowRight/></button>}
      <button onClick={controls.album}>{en?"Photo album":"Album foto"}<FiArrowRight/></button>
    </nav>
    {controls.collectibles.length>0 && <details className="world-objects"><summary>{en?"Studio collection":"Koleksi studio"} · {controls.discoveries.length}/{controls.collectibles.length}</summary>
      <nav className="world-directory" aria-label={en?"Collection":"Koleksi"}>
        {controls.collectibles.map(key=><button key={key} onClick={()=>controls.lookAt(key)}>{collection[key][en?1:0]}{controls.discoveries.includes(key)?<small>{en?"Found":"Ditemukan"}</small>:<FiArrowRight/>}</button>)}
      </nav>
    </details>}
    <details className="world-objects"><summary>{en?"All studio objects":"Semua objek studio"}</summary>
      <nav className="world-directory" aria-label={en?"Studio":"Objek studio"}>
        {stops.map((s,i)=><button key={s.id} onClick={()=>navigate(s.id)} aria-current={s.id===stop.id?"step":undefined}>
          <em>{s.inTour?String(i+1).padStart(2,"0"):"+"}</em><span>{s.title}{!en && i>0 && <small>{stations[s.id][0]}</small>}</span><FiArrowRight/>
        </button>)}
      </nav>
    </details>
    </details>
  </>;
}

function Evidence({links,stops,decks,navigate,role,en}) {
  return <div className="world-directory">
    {links.map(({source,card})=>{
      const stop=stops.find(s=>s.source===source);
      const i=decks[source].findIndex(c=>c.key===card.key);
      if(!stop || i<0)return null;
      const description=proofSummary(card.project,role,en) || card.text || card.meta || card.tags?.slice(0,4).join(", ");
      return <button key={source+":"+i} onClick={()=>navigate(stop.id,i,"detail")}>
        <span>{card.title}<small>{[stop.title,description].filter(Boolean).join(" · ")}</small></span><FiArrowRight/>
      </button>;
    })}
  </div>;
}

function Skills({item,stops,decks,navigate,en}){
  const [active,setActive]=useState("");
  const results=useRef(null);
  const groupLinks=[
    ...item.examples.map(card=>({source:"portofolio",card})),
    ...item.credentials.map(i=>({source:"certifications",card:decks.certifications[i]})),
  ];
  const links=active?skillEvidence(active,decks):groupLinks;
  return <>
    <ul className="skill-list">{item.skills.map((skill,i)=>{
      const label=<>{skill.logo && <Image src={skill.logo} alt="" unoptimized width={26} height={26}/>}
        <span>{skill.name}{skill.note && <small>{skill.note}</small>}</span></>;
      const available=skillEvidence(skill.name,decks).some(link=>stops.some(s=>s.source===link.source));
      return <li key={i}>{available?<button aria-pressed={active===skill.name}
        onClick={()=>{
          setActive(active===skill.name?"":skill.name);
          if(active!==skill.name)requestAnimationFrame(()=>results.current?.scrollIntoView({block:"nearest"}));
        }}>{label}<FiArrowUpRight/></button>:label}</li>;
    })}</ul>
    {item.application && !active && <section><h3>{en?"In practice":"Penerapan"}</h3><p>{item.application}</p></section>}
    <div aria-live="polite" ref={results}>
      {active && <button className="clear-skill" onClick={()=>setActive("")}>{active} <FiX/><span className="sr-only">{en?"Clear filter":"Hapus filter"}</span></button>}
      <Evidence {...{links,stops,decks,navigate}}/>
    </div>
  </>;
}

function ExperiencePhoto({item,en}){
  const [large,setLarge]=useState(false);
  const [failed,setFailed]=useState(false);
  if(failed)return <p role="alert">{en?"Photo unavailable. ":"Foto belum bisa dimuat. "}<button className="underline" onClick={()=>setFailed(false)}>{en?"Try again":"Coba lagi"}</button></p>;
  return <figure className="experience-photo">
    <button type="button" aria-expanded={large} onClick={()=>setLarge(!large)}
      aria-label={large?(en?"Reduce photo":"Perkecil foto"):(en?"Enlarge photo":"Perbesar foto")}>
      <Image unoptimized onError={()=>setFailed(true)} src={item.image} width={840} height={600} alt={item.title}/>
      <span>{large?(en?"Reduce":"Perkecil"):(en?"Enlarge":"Perbesar")}</span>
    </button>
    {isIllustration(item.image) && <figcaption>{en?"Illustration":"Ilustrasi"}</figcaption>}
  </figure>;
}

function Document({role,portfolio,item,stop,lang,navigate,stops,decks}) {
  const en=lang==="en";
  const {profile,socialLinks}=portfolio;
  const {certificate}=item;
  const projects=stops.find(s=>s.source==="portofolio");
  const next=(decks.portofolio.findIndex(c=>c.key===item.key)+1)%Math.max(1,decks.portofolio.length);
  const contact=stops.find(s=>s.source==="connect");
  if(item.project) return <ProjectFile role={role} project={item.project} lang={lang} email={contact && profile.email}
    next={projects && decks.portofolio.length>1 && decks.portofolio[next]} onNext={()=>navigate(projects.id,next,"detail")}/>;
  return <article className="world-document">
    {certificate && certificate.name!==item.title && <h2>{certificate.name}</h2>}
    {item.meta && <strong>{item.meta}</strong>}
    {stop.source==="experience" && item.image && <ExperiencePhoto item={item} en={en}/>}
    {["about","monitor"].includes(stop.source) && <div className="cover-studio"><PortraitGallery name={profile.name} photo={profile.photo} lang={lang}/></div>}
    {stop.text && <p>{stop.text}</p>}
    {item.internship && <h3>{en?"Team outcome":"Hasil tim"}</h3>}
    {(item.detail || item.text) && <p>{item.detail || item.text}</p>}
    {item.exchangeKey!=null && stops.some(s=>s.source==="experience") && <button className="role-contact" onClick={()=>navigate(stops.find(s=>s.source==="experience").id,decks.experience.findIndex(c=>c.key===item.exchangeKey),"detail")}>{en?"Read about the exchange":"Baca pengalaman pertukaran"}<FiArrowRight/></button>}
    {item.internship && <><h3>{en?"My contribution":"Kontribusi saya"}</h3>
      <p>{en?"I led a team of three, designed the database in Lucidchart and integrated Midtrans. I tested the API in Postman and tracked issues in Trello.":"Saya memimpin tim tiga orang, merancang basis data di Lucidchart, dan mengintegrasikan Midtrans. Saya menguji API dengan Postman dan mencatat temuan di Trello."}</p>
    </>}
    {item.internship && <section className="studio-sample"><h3>{en?"How I checked access":"Cara saya menguji akses kelas"}</h3>
      <ol>{(en?["Select a course and start checkout.","Complete payment through Midtrans.","Open the purchased materials using the buyer’s account."]:
        ["Pilih kelas dan mulai pembelian.","Selesaikan pembayaran melalui Midtrans.","Buka materi kelas yang dibeli dari akun pembeli."]).map((step,i)=><li key={step}>{i+1}. {step}</li>)}</ol></section>}
    {item.notes?.length>0 && <ul>{item.notes.map((note,i)=><li key={i}>{note}</li>)}</ul>}
    {!item.skills && item.tags?.length>0 && <p>{item.tags.join(" · ")}</p>}
    {item.skills && <Skills {...{item,stops,decks,navigate,en}}/>}
    {item.url && <>
      {item.opening && item.opening!==item.text && <p>{item.opening}</p>}
      {item.proofUrl && <a className="role-contact" href={item.proofUrl} target="_blank" rel="noreferrer">
        {en?"Open supporting material":"Buka lampiran bukti"} · {item.title}<FiArrowRight/></a>}
      {item.proofImage && <figure><Image unoptimized src={item.proofImage} alt={item.proofLabel || item.title} width={800} height={480}/><figcaption>{item.proofLabel}</figcaption></figure>}
      <div className="cv-actions">
        <a className="world-cta" href={item.url} download data-role={item.role}><FiDownload/>{en?"Download CV":"Unduh CV"}</a>
        <button onClick={()=>navigate(stop.id,0,"quick")}>{en?"Other roles":"Posisi lain"}</button>
      </div>
      {stops.some(s=>s.source==="monitor") && <button className="role-contact" onClick={()=>navigate(stops.find(s=>s.source==="monitor").id)}>{en?"Explore studio":"Jelajahi studio"} · {item.title}<FiArrowRight/></button>}
      <Evidence en={en} role={item.focus ?? item.role} links={roleEvidence(item,decks)} {...{stops,decks,navigate}}/>
      {contact && <button className="role-contact" onClick={()=>navigate(contact.id)}>{en?"Contact":"Hubungi"} {profile.name}<FiArrowRight/></button>}
    </>}
    {certificate && <>
      {[certificate.image,certificate.appendixImage].filter(Boolean).map((src,i)=>
        <CertificateZoom key={src} labels={{zoom:en?"Zoom":"Perbesaran",zoomIn:en?"Zoom in":"Perbesar",zoomOut:en?"Zoom out":"Perkecil",zoomReset:en?"Reset":"Atur ulang"}}>
          <Image fill sizes="(max-width: 800px) 95vw, 780px" className="certificate-image" src={src} alt={item.title+(i?(en?" · Appendix":" · Lampiran"):"")}/>
        </CertificateZoom>)}
      {certificate.certificateUrl && <a className="world-cta" href={certificate.certificateUrl} target="_blank" rel="noreferrer">
        {/\.pdf(?:\?|$)/i.test(certificate.certificateUrl)?(en?"Open certificate PDF":"Buka sertifikat PDF"):(en?"Verify with issuer":"Verifikasi di penerbit")} <FiArrowUpRight/></a>}
    </>}
    {stop.source==="connect" && <>
      <div className="world-actions"><a className="world-cta" href={"mailto:"+profile.email}>{en?"Send email":"Kirim email"}</a>
        <CopyEmail email={profile.email} lang={lang}/></div>
      <div className="world-directory">{socialLinks.map(s=><a key={s.id || s.href} href={s.href} rel="noreferrer" target="_blank">{s.name}<FiArrowUpRight/></a>)}</div>
    </>}
  </article>;
}

export default function WorldDialog({panel,stops,stop,deck,item,lang,portfolio,navigate,close,decks,controls}) {
  const dialog=useRef(null);
  const en=lang==="en";
  const playlist=panel==="playlist" || (stop.source==="music" && panel==="detail");
  const notes=panel==="notes",styles=panel==="styles";
  const photos=panel==="photos",news=panel==="news";
  const album=[...controls.snapshots,...albumPhotos(controls.settings,portfolio.profile.photo,decks.experience)];
  if(!controls.settings.hiddenProps.includes("CampTicket"))album.push({src:"/studio/camp-nou.svg",title:"Camp Nou",description:"Kartu pos ilustrasi · Barcelona",description_en:"Illustrated postcard · Barcelona"});
  const menu=panel==="menu",quick=panel==="quick",list=panel==="list" || quick,atmosphere=panel==="atmosphere";
  useLayoutEffect(()=>{
    const node=dialog.current;
    node.showModal();
    if(list && controls.archive){
      node.querySelector('[data-row="'+controls.archive.index+'"]')?.focus({preventScroll:true});
      node.scrollTop=controls.archive.scroll;
    }
    return ()=>node.close();
  },[list,controls.archive]);
  function click(e) {
    if(e.target===dialog.current) return close();
    const href=e.target.closest("a")?.getAttribute("href");
    if(href?.startsWith("#")){
      const target=document.getElementById(href.slice(1));
      if(target && dialog.current.contains(target)) {
        e.preventDefault();
        target.scrollIntoView({block:"start"});
      }
    }
  }
  return <dialog ref={dialog} onCancel={e=>{e.preventDefault();close();}} onClick={click}
    className="world-dialog" data-print={photos?"album":news?"paper":undefined} data-case={!styles && !notes && !news && !!item.project && !list && !menu && !atmosphere && !playlist && !photos} aria-labelledby="sheet-title">
    <div className="world-file">
      <header><h2 id="sheet-title">{styles?(en?"Visual style":"Gaya visual"):notes?"After Hours":news?"Daily Bugle":playlist?"Playlist":photos?(en?"Photo album":"Album foto"):menu?(en?"Portfolio":"Portofolio"):atmosphere?(en?"Studio settings":"Suasana studio"):(list?stop.title:item.title)}</h2>
        {(panel==="detail" || panel==="direct") && item.project && !controls.preview &&
          <a className="study-language" href={studyUrl(item.project,en?"id":"en",controls.role?.role)} hrefLang={en?"id":"en"}>{en?"ID":"EN"}</a>}
        {panel==="detail" && controls.cvStop && decks.cv[controls.returnRole] &&
          <button className="return-role" title={decks.cv[controls.returnRole].title} onClick={item.project?close:()=>navigate(controls.cvStop.id,controls.returnRole,"detail")}>
            <FiArrowLeft/><span>{en?"Back to CV":"Kembali ke CV"}</span>
          </button>}
        <button onClick={close} aria-label={en?"Close":"Tutup"}><FiX/></button></header>
      {controls.downloadError && <p role="alert">{en?"CV unavailable. Try again or ":"CV belum tersedia. Coba lagi atau "}<a className="underline" href={"mailto:"+portfolio.profile.email}>{en?"contact Imam":"hubungi Imam"}</a>.</p>}
      {styles?<Styles {...{en,controls}}/>:notes?<Notebook {...{en,controls}}/>:playlist?<Playlist player={controls.player} en={en}/>:photos?<Album photos={album} removePhoto={controls.removePhoto} error={controls.photoError} en={en} instant={controls.instant} play={controls.player.play}/>:
        news?<Newspaper stories={controls.stories} en={en} navigate={navigate}/>:
        atmosphere?<Atmosphere {...{en,controls}}/>:menu?<QuickAccess {...{stops,stop,en,navigate,decks,controls}}/>:
        list?<Archive archive={controls.archive} {...{deck,stop,lang,navigate,quick}}/>:<Document role={controls.role} {...{portfolio,stop,item,lang,navigate,stops,decks}}/>}
    </div>
  </dialog>;
}
