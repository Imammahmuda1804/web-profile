"use client";

import { useState, useRef, useMemo, useEffect, useEffectEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useVisits } from "./useVisits";
import { roleHash, monitorSample } from "@/lib/studioEvidence.mjs";
import { FiCamera, FiDownload, FiMail, FiArrowLeft, FiArrowRight, FiGrid, FiHome, FiMoon, FiSun, FiVolume2, FiVolumeX, FiX, FiMapPin, FiChevronsDown, FiMaximize, FiPlay } from "react-icons/fi";
import { getLocalizedData } from "@/data/translations";
import { withRanahPresentation } from "@/lib/ranahPresentation.mjs";
import { localizedPath, projectSlug } from "@/lib/portfolioRoutes.mjs";
import { normalizeProjects } from "@/lib/projectModel.mjs";
import { studioSettings, makeDecks, itinerary, moods } from "@/lib/studioTour.mjs";
import { useRoom, useControls, useSound } from "./useStudio";
import shots from "./shots.json";
import Callout from "./Callout";
import { boardPhotos, collection, frontPage, shelfLayout } from "@/lib/studioCollection.mjs";
import { MiniPlayer } from "./Player";
import { notebookPages, savedStyle, visualStyles } from "@/lib/studioStyles.mjs";
import Leader from "./Leader";
import { focusDecks, guidedStops, padangMood } from "@/lib/guidedTour.mjs";
import { GuidedTour } from "./GuidedTour";

const WorldDialog=dynamic(()=>import("./WorldDialog"));
const pad=n=>String(n).padStart(2,"0");
const oldLinks={"project-index":"portofolio",achievements:"education",projects:"portofolio",contact:"connect",hero:"home","tech-stack":"skills",certificates:"certifications"};
const pins=["portofolio","experience","skills","models","education","certifications","connect","tablet","laptop","cv","about","music","monitor"];
const parents={about:"monitor",models:"portofolio",laptop:"portofolio",tablet:"portofolio",music:"monitor"};

// Project the same coordinates as the ortho overview onto its square poster.
function anchor(id) {
  const [x,y,z]=id==="models"?[2.36,1.32,1.57]:shots[id];
  const [,center,,size,angle,pitch]=shots.home;
  const horizontal=x*Math.cos(angle)-z*Math.sin(angle);
  const up=(y-center)*Math.cos(pitch)-(x*Math.sin(angle)+z*Math.cos(angle))*Math.sin(pitch);
  // Match the precision of browser CSS serialization during hydration.
  const percent=value=>Number(value.toFixed(3))+"%";
  return {left:percent(50+100*horizontal/size),top:percent(50-100*up/size)};
}

export default function Studio({data,lang,initialProject,preview,onExit,onLanguage,initialStop}) {
  const en=lang==="en";
  const root=useRef(null),canvas=useRef(null),hint=useRef(null);
  const opener=useRef(null);
  const preferences=useRef(null);
  const firstScroll=useRef(0);
  const visited=useRef(false);
  const settings=useMemo(()=>studioSettings(data.studio),[data.studio]);
  const portfolio=useMemo(()=>{
    const local=getLocalizedData(data,lang);
    return {...local,projects:normalizeProjects(withRanahPresentation(local.projects),local.featuredProjectSlugs,lang)};
  },[data,lang]);
  const {profile}=portfolio;
  const [focus,setFocus]=useState("");
  const [guiding,setGuiding]=useState(false);
  const [printing,setPrinting]=useState(0);
  const base=useMemo(()=>makeDecks(portfolio,lang),[portfolio,lang]);
  const stops=useMemo(()=>itinerary(settings,base,lang),[settings,base,lang]);
  const role=base.cv.find(c=>c.role===focus);
  const decks=useMemo(()=>focusDecks(base,role),[base,role]);
  const screen=useMemo(()=>monitorSample(role,en,base.certifications[role?.credential]),[role,en,base]);
  const steps=useMemo(()=>guidedStops(stops,decks,role),[stops,decks,role]);
  const focusIndex=Math.max(0,base.cv.indexOf(role));
  const tourSeconds=steps.reduce((total,s)=>total+s.ms,0)/1000;
  const board=useMemo(()=>stops.some(s=>s.source==="experience")?boardPhotos(decks.experience):[],[decks,stops]);
  const collectibles=Object.keys(collection).filter(key=>!settings.hiddenProps.includes(key));
  const [inspect,setInspect]=useState("");
  const shelf=useMemo(()=>shelfLayout(settings.hiddenProps),[settings]);
  const stories=useMemo(()=>frontPage(decks,stops,portfolio),[decks,stops,portfolio]);
  const [cinematic,setCinematic]=useState(false);
  const [styleId,setStyleId]=useState("original");
  const [syncMusic,setSyncMusic]=useState(false);
  const [kick,setKick]=useState(0);
  const pages=useMemo(()=>notebookPages(settings,en),[settings,en]);
  const [found,setFound]=useState([]);
  const unlocked=!!preview || found.includes("Jersey") || !collectibles.includes("Jersey");
  const multiverse=styleId==="comic";
  const discoveries=collectibles.filter(key=>found.includes(key));
  useEffect(()=>{
    if(preview)return;
    const frame=requestAnimationFrame(()=>{
      try {
        const keys=JSON.parse(localStorage.getItem("studio-found")||"[]");
        if(Array.isArray(keys))setFound(keys.filter(k=>Object.hasOwn(collection,k)));
        setStyleId(savedStyle(localStorage.getItem("studio-style"),localStorage.getItem("studio-multiverse"),
          settings.hiddenProps.includes("Jersey") || (Array.isArray(keys) && keys.includes("Jersey"))));
        setSyncMusic(localStorage.getItem("studio-sync")==="on");
      }catch{}
    });
    return ()=>cancelAnimationFrame(frame);
  },[preview,settings.hiddenProps]);
  const [divergence,setDivergence]=useState(0);
  const labels=useMemo(()=>({
    ...Object.fromEntries(Object.entries(collection).map(([id,names])=>[id,names[en?1:0]])),
    memory:en?"Experience details":"Detail pengalaman",
    ...Object.fromEntries(stops.map(s=>[s.id,s.title])),
    atmosphere:en?"Studio settings":"Suasana studio",lamp:en?"Switch light":"Ganti cahaya",
    dial:settings.audio?"Volume":"",audio:settings.audio?(en?"Sound":"Suara"):"",
    game:en?"Player one":"Pemain satu",greeting:en?"Say hello":"Sapa Imam",comic:en?"Into the city":"Di balik kota",
    photo:en?"Photo album":"Album foto",next:en?"Next track":"Lagu berikutnya",previous:en?"Previous track":"Lagu sebelumnya",
    ticket:en?"Student exchange":"Pertukaran mahasiswa",
  }),[stops,en,settings.audio]);
  const entry=initialProject?decks.portofolio.findIndex(c=>projectSlug(c.project)===initialProject):-1;
  const cvStop=stops.find(s=>s.source==="cv");
  const contactStop=stops.find(s=>s.source==="connect");
  const projectStop=stops.find(s=>s.source==="portofolio");
  const [position,setPosition]=useState({id:entry>=0?projectStop?.id:initialStop||"home",index:Math.max(0,entry)});
  const [panel,setPanel]=useState(entry>=0?"direct":"");
  const [returnRole,setReturnRole]=useState(null);
  const [reduced,setReduced]=useState(false);
  const [paused,setPaused]=useState(false);
  const [intro,setIntro]=useState(false);
  const [volume,setVolume]=useState(settings.musicVolume);
  const [sample,setSample]=useState(false);
  const [slideIndex,setSlide]=useState(0);
  const [effect,setEffect]=useState("");
  const [lamp,setLamp]=useState(true);
  const [quality,setQuality]=useState("auto");
  const effectTimer=useRef(null);
  useEffect(()=>()=>clearTimeout(effectTimer.current),[]);
  const [automatic,setAutomatic]=useState(settings.automaticLight);
  const [mood,setMood]=useState(settings.mood);
  useEffect(()=>{
    if(!automatic)return;
    const update=()=>setMood(padangMood());
    const frame=requestAnimationFrame(update);
    const timer=setInterval(update,60000);
    return ()=>{cancelAnimationFrame(frame);clearInterval(timer);};
  },[automatic]);
  const dark=mood==="midnight";
  const ambient={match:"match",city:"rain",quiet:"morning"}[styleId]||mood;
  const soundPlayer=useSound(settings,ambient,volume,setVolume,decks.music,preview);
  const {sound,play,toggle,audioError,current:song}=soundPlayer;
  const step=Math.max(0,stops.findIndex(s=>s.id===position.id));
  const stop=stops[step];
  const {id,source}=stop;
  const instant=reduced || paused || stop.animation===false;
  const player={...soundPlayer,visualize:!instant && quality!=="low"};
  const layer=sample && ["portofolio","certifications","cv"].includes(id)?"archive":sample?"card":stop.layer || settings.layer;
  const params=new URLSearchParams();
  if(sample)params.set("layer","hybrid");
  if(role)params.set("focus",role.role);
  const query=params.size?"?"+params:"";
  const tour=stops.filter(s=>s.inTour);
  const chapter=tour.findIndex(s=>s.id===(stop.inTour?id:parents[id]));
  const deck=decks[source],index=Math.min(position.index,deck.length-1),item=deck[index];
  const trackVisit=useVisits(preview,id,panel,item);
  const home=id==="home";
  const left=stop.side==="left" || (stop.side==="auto" && shots[id][0]>.1);
  const locationFor=(target,i,action)=>{
    if(target===cvStop?.id){
      if(action==="quick")return "#cv~list";
      if(action==="detail" && decks.cv[i])return "#"+roleHash(decks.cv[i].role);
    }
    return "#"+target+(i?"~"+(i+1):"");
  };

  useEffect(()=>{
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const media=matchMedia("(prefers-color-scheme: dark)");
    function onChange(){
      setReduced(reduce.matches);
      let theme,saved,auto=settings.automaticLight;
      try {
        if(!preview) {
          const renderMode=localStorage.getItem("studio-quality");
          if(["auto","low","high"].includes(renderMode))setQuality(renderMode);
          theme=localStorage.getItem("theme");
          saved=localStorage.getItem("studio-mood");
          const pref=localStorage.getItem("studio-auto");
          if(pref!==null)auto=pref==="yes";
          setPaused(localStorage.getItem("studio-paused")==="yes");
        }
      } catch {}
      const night=theme?theme==="dark":settings.light==="system"?media.matches:settings.mood==="midnight";
      setAutomatic(auto);
      setMood(auto?padangMood():Object.hasOwn(moods,saved)?saved:night?"midnight":settings.mood==="midnight"?"golden":settings.mood);
    }
    const frame=requestAnimationFrame(onChange);
    reduce.addEventListener("change",onChange);
    media.addEventListener("change",onChange);
    return ()=>{
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change",onChange);
      media.removeEventListener("change",onChange);
    };
  },[settings,preview]);
  useEffect(()=>{
    if(preview) return;
    function readLink() {
      setSample(new URLSearchParams(location.search).get("layer")==="hybrid");
      const [key,n]=location.hash.slice(1).split("~");
      if(key) setIntro(false);
      if(!key && initialProject && location.pathname.includes("/projects/")) return;
      setGuiding(false);
      const roleIndex=base.cv.findIndex(c=>roleHash(c.role)===key);
      const active=base.cv[roleIndex] || base.cv.find(c=>c.role===new URLSearchParams(location.search).get("focus"));
      setFocus(active?.role || "");
      const target=key==="approach"?"portofolio":oldLinks[key] || key || "home";
      const cvList=key==="cv" && n==="list";
      const next=roleIndex>=0 || cvList?cvStop:stops.find(s=>s.id===target) || stops.find(s=>s.source===target);
      if(!next) return;
      const cat=new URLSearchParams(location.search).get("cat");
      const first=cat?focusDecks(base,active)[next.source].findIndex(c=>c.project?.categories.includes(cat)):-1;
      setInspect("");
      setSlide(0);
      setPosition({id:next.id,index:roleIndex>=0?roleIndex:Math.max(0,Number.parseInt(n,10)-1 || first)});
      setReturnRole(null);
      setPanel(roleIndex>=0?"detail":cvList?"quick":"");
    }
    const frame=requestAnimationFrame(readLink);
    window.addEventListener("hashchange",readLink);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("hashchange",readLink);};
  },[preview,initialProject,stops,base,cvStop]);
  useEffect(()=>{
    function keys(e){if(!e.metaKey && !e.ctrlKey && !e.altKey) setIntro(false);}
    window.addEventListener("keydown",keys,true);
    return ()=>window.removeEventListener("keydown",keys,true);
  },[]);

  function setLocation(target,i,action) {
    if(!preview) history.replaceState(history.state,"",localizedPath("/",lang)+query+(target==="home"?"":locationFor(target,i,action)));
  }
  function toggleAutomatic(value){
    setAutomatic(value);
    if(value){
      setStyleId("original");
      setMood(padangMood());
    }
    if(!preview)try{
      localStorage.setItem("studio-auto",value?"yes":"no");
      if(value)localStorage.setItem("studio-style","original");
      else localStorage.setItem("studio-mood",mood);
    }catch{}
  }
  function lighting(next){
    toggleAutomatic(false);
    play("lamp");
    setMood(next);
    if(preview) return;
    const value=next==="midnight"?"dark":"light";
    document.documentElement.setAttribute("data-portfolio-theme",value);
    document.documentElement.classList.toggle("light",value==="light");
    try {localStorage.setItem("theme",value);localStorage.setItem("studio-mood",next);} catch {}
  }
  function pauseMotion(){
    setPaused(!paused);
    if(!preview) try {localStorage.setItem("studio-paused",paused?"no":"yes");} catch {}
  }
  function enterCinema(){
    setIntro(false);
    setPanel("");
    setCinematic(true);
  }
  function syncTrack(key){
    const next=player.playlist.find(s=>s.id===visualStyles[key].song);
    if(next && next.id!==song.id)player.start(next,sound);
  }
  function toggleSync(){
    if(!syncMusic)syncTrack(styleId);
    setSyncMusic(!syncMusic);
    if(!preview)try{localStorage.setItem("studio-sync",syncMusic?"off":"on");}catch{}
  }
  function chooseStyle(key){
    if(key==="match" && !unlocked)return;
    if(syncMusic)syncTrack(key);
    setStyleId(key);
    lighting(visualStyles[key].mood || settings.mood);
    if(!preview)try{localStorage.setItem("studio-style",key);}catch{}
    setPanel("");
    if(["Watch","Jersey"].includes(inspect))lookAt("");
    if(key==="comic" && !instant)select("comic");
    if(!inspect || ["Watch","Jersey"].includes(inspect))preferences.current?.focus({preventScroll:true});
  }
  function openPanel(kind){
    setGuiding(false);
    setCinematic(false);
    firstScroll.current=0;
    const active=document.activeElement;
    opener.current=root.current?.contains(active)?active:null;
    setIntro(false);
    if(kind==="detail") {
      play("paper");
    }
    if(kind==="detail" && source==="cv"){setFocus(item.role);setLocation(id,index,kind);}
    setReturnRole(null);
    setPanel(kind);
  }
  useEffect(()=>{
    if(panel || !opener.current) return;
    const button=opener.current.isConnected?opener.current:root.current?.querySelector(".world-note .world-cta, .world-intro button");
    opener.current=null;
    button?.focus({preventScroll:true});
  },[panel]);
  function lookAt(target){
    setGuiding(false);
    setCinematic(false);
    firstScroll.current=0;
    setIntro(false);
    setPanel("");
    setInspect(target);
    if(target && !found.includes(target)){
      const seen=[...found,target];
      setFound(seen);
      if(!preview)try{localStorage.setItem("studio-found",JSON.stringify(seen));}catch{}
    }
    if(target==="Football")setKick(n=>n+1);
    if(target==="Earth42" && !instant)select("comic");
    if(target==="Clock"){
      setDivergence(v=>v+1);
      play("clock");
    }else if(target==="Photo")play("photo");
    else if(target.startsWith("Manga") || ["CampTicket","AfterHours"].includes(target))play("paper");
    else if(target==="Football")play("kick");
    else if(target)play("comic");
  }
  function cycle(delta){
    const n=collectibles.length;
    lookAt(collectibles[(collectibles.indexOf(inspect)+delta+n)%n]);
  }
  function select(target,i) {
    setGuiding(false);
    if(Object.hasOwn(collection,target)){
      if(target===inspect && target==="Bugle")return openPanel("news");
      if(target===inspect && target==="Watch")return openPanel("styles");
      if(target===inspect && target==="Jersey")return chooseStyle("match");
      if(target===inspect && target==="Football")return lookAt(target);
      if(target===inspect && canRead)return openPanel("notes");
      if(target===inspect && target==="Photo")return select("photo");
      if(target===inspect && !target.startsWith("Manga") && target!=="Clock")return select("comic");
      return lookAt(target);
    }
    if(target==="memory"){
      const destination=stops.find(s=>s.source==="experience");
      const slot=board[i]?.index;
      if(destination && slot>=0)navigate(destination.id,slot,"detail");
      return;
    }
    if(target==="home" && home && !inspect) return;
    if(target==="lamp"){play("lamp");setLamp(v=>!v);return;}
    if(target==="photo"){play("photo");return openPanel("photos");}
    if(["game","greeting","comic"].includes(target)){
      play(target==="greeting"?"keys":target);
      clearTimeout(effectTimer.current);
      setEffect(target);
      effectTimer.current=setTimeout(()=>setEffect(""),target==="comic"?940:2400);
      return;
    }
    if(target==="previous" || target==="next"){
      if(settings.audio)player.skip(target==="previous"?-1:1);
      return;
    }
    if(target==="models" && source==="portofolio" && projectable)return projectNow();
    if(target==="atmosphere") return openPanel(target);
    if(target==="dial") {
      if(!settings.audio) return;
      setVolume(v=>v>=100?0:Math.min(100,v+10));
      if(id!=="music") select("music");
      return;
    }
    if(target==="ticket") {
      const ticket=decks.experience.findIndex(c=>/padjadjaran/i.test(c.title+" "+c.meta));
      const board=stops.find(s=>s.source==="experience");
      if(board) navigate(board.id,Math.max(0,ticket),ticket<0?"list":"");
      return;
    }
    if(target==="audio") return toggle();
    if(target===id && source==="music") return toggle();
    const next=stops.find(s=>s.id===target);
    if(!next) return;
    if(target===id && target!=="home" && (i===undefined || target==="portofolio" && index%3===i)) {openPanel("detail");return;}
    const group=target!==id?0:target==="portofolio"?index-index%3:target==="skills"?index-index%5:0;
    if(i!==undefined && i+group>=decks[next.source].length)return;
    if(target==="skills" && target===id && i+group===index)return openPanel("detail");
    const value=i===undefined?0:Math.min(decks[next.source].length-1,i+group);
    navigate(target,value);
  }
  function navigate(target,i,action="",automaticStep=false) {
    if(!automaticStep)setGuiding(false);
    if(i===undefined)i=target===cvStop?.id?focusIndex:0;
    if(target===cvStop?.id && action==="detail")setFocus(decks.cv[i]?.role || "");
    if(action!=="detail" || target===cvStop?.id)setReturnRole(null);
    else if(source==="cv" && panel==="detail")setReturnRole(index);
    if(action){
      setCinematic(false);
      if(!panel && root.current?.contains(document.activeElement))opener.current=document.activeElement;
    }
    firstScroll.current=0;
    setIntro(false);
    setInspect("");
    play(target);
    setSlide(0);
    setPosition({id:target,index:i});
    setPanel(action);
    setLocation(target,i,action);
  }
  function endTour(){
    setGuiding(false);
    requestAnimationFrame(()=>root.current?.querySelector(".guide-start, .world-note .world-cta, .world-utilities button")?.focus({preventScroll:true}));
  }
  function move(delta) {
    setGuiding(false);
    if(home && roomStatus==="loading" && !instant && !initialProject) {
      firstScroll.current=delta;
      return;
    }
    const next=tour[Math.max(0,chapter)+delta];
    if(next?.source==="certifications" && role?.credential>=0)return navigate(next.id,role.credential);
    if(next) navigate(next.id);
    else if(delta>0 && !home) navigate("home");
  }
  function turn(delta) {
    setGuiding(false);
    if(deck.length<2 && source!=="music") return move(delta);
    if(source==="music"){player.skip(delta);return;}
    navigate(id,(index+delta+deck.length)%deck.length);
  }
  const batch=index-index%3;
  const projectable=stops.find(s=>s.id==="models" && s.source==="models");
  function projectNow(){
    navigate("models",Math.max(0,decks.models.findIndex(c=>c.key===item.key)));
  }
  const firstSlot=id==="skills"?index-index%5:0;
  const modules=decks.skills.slice(firstSlot,firstSlot+5);
  const roomStatus=useRoom(canvas,{screen,printing,stories,shelf,styleId,kick,cinematic,id:inspect?"home":id,inspect,divergence:inspect==="Clock"?divergence:0,board,stop,left,modules,slideIndex,quality,song,en,effect,lamp,mood,instant,volume,settings,index,item,profile,field:decks.home[0].field,sound,drawer:index%3,labels,hint,
    intro:intro && !instant && home,documentOpen:!!panel,play,
    files:source==="portofolio"?deck.slice(batch,batch+3):decks.portofolio.slice(0,3),
    cert:item.certificate?item:decks.certifications[0],gallery:source==="tablet"?item:decks.tablet[0]},select);
  const ready=roomStatus==="ready";
  const [snapshots,setSnapshots]=useState([]);
  const [photoError,setPhotoError]=useState("");
  useEffect(()=>{
    if(preview)return;
    const frame=requestAnimationFrame(()=>{
      try{
        const saved=JSON.parse(localStorage.getItem("studio-pictures") || "[]");
        if(Array.isArray(saved))setSnapshots(saved.filter(p=>p?.local===true && typeof p.src==="string" && p.src.startsWith("data:image/jpeg;base64,")).slice(0,5));
      }catch{}
    });
    return ()=>cancelAnimationFrame(frame);
  },[preview]);
  function storePictures(next){
    setSnapshots(next);
    if(preview)return;
    try{localStorage.setItem("studio-pictures",JSON.stringify(next));setPhotoError("");}
    catch{setPhotoError(en?"Browser storage unavailable. Photos last until reload.":"Penyimpanan browser tidak tersedia. Foto bertahan sampai halaman dimuat ulang.");}
  }
  function capture(){
    if(!ready)return;
    play("photo");
    canvas.current.dispatchEvent(new CustomEvent("studio-capture",{detail:src=>{
      if(!src){setPhotoError(en?"Could not save photo.":"Foto gagal disimpan.");return;}
      storePictures([{src,title:labels[inspect] || stop.title,portrait:canvas.current.height>canvas.current.width,date:new Date().toLocaleDateString(en?"en-US":"id-ID"),local:true},...snapshots].slice(0,5));
      openPanel("photos");
    }}));
  }
  const resumeScroll=useEffectEvent(()=>{
    const delta=firstScroll.current;
    firstScroll.current=0;
    if(delta && home && !panel) move(delta);
  });
  useEffect(()=>{
    if(roomStatus==="loading" || !firstScroll.current) return;
    const frame=requestAnimationFrame(resumeScroll);
    return ()=>cancelAnimationFrame(frame);
  },[roomStatus]);
  const canRead=pages.length>0 && collectibles.includes("AfterHours") && ["AfterHours","CampTicket","GoldenBall","Scarf","Crest","Coffee"].includes(inspect);
  const inspecting=ready && !!inspect;
  useControls(root,inspecting?cycle:move,()=>guiding?endTour():cinematic?setCinematic(false):inspecting?lookAt(""):navigate("home"),inspecting?cycle:turn,Boolean(panel));
  useEffect(()=>{
    if(!home || location.hash)visited.current=true;
    if(visited.current || !ready || preview || !settings.intro || !home || instant || initialProject || location.hash || panel || firstScroll.current) return;
    try {
      if(localStorage.getItem("studio-intro")) return;
      localStorage.setItem("studio-intro","seen");
    } catch {return;}
    const frame=requestAnimationFrame(()=>setIntro(true));
    const timer=setTimeout(()=>setIntro(false),3400);
    return ()=>{cancelAnimationFrame(frame);clearTimeout(timer);};
  },[ready,home,instant,preview,settings.intro,initialProject,panel]);

  const poster=home?(dark?"night":"day"):id==="models"?"Projector":id==="experience"?"experience-board":id;
  const themeLabel=en?"Lighting, motion and sound":"Suasana, gerak, dan suara";
  const resumeLabel=en?"Resume animation":"Lanjutkan animasi";
  const overview=en?"Studio overview":"Kembali ke studio";
  const language=en?"ID":"EN";
  const audioLabel=sound?(en?"Pause music":"Jeda musik"):(en?"Play music":"Putar musik");
  const cameraLabel=en?"Save this view":"Simpan sudut ini";
  const links=pins.filter(k=>stops.some(s=>s.id===k));
  return <main className="world" onClickCapture={event=>{
    trackVisit(event);
    const link=event.target.closest("a[download][data-role]");
    if(link && cvStop){
      const i=decks.cv.findIndex(row=>row.role===link.dataset.role);
      if(i<0)return;
      setPrinting(count=>count+1);
      navigate(cvStop.id,i);
    }
  }} ref={root} id={preview?"studio-preview":"main-content"}
    onPointerDownCapture={e=>{if(!e.target.closest(".world-skip")) setIntro(false);}}
    onClick={event=>{if(guiding && !event.target.closest(".guide-bar"))setGuiding(false);}}
    data-style={styleId} data-cinema={cinematic} data-multiverse={multiverse}
    data-effect={effect} data-intro={intro && ready && home && !instant} data-mood={mood} data-instant={instant}
    data-inspecting={inspecting} data-home={home || inspecting} data-left={left} data-ready={ready} data-night={dark} data-preview={!!preview} data-layer={layer}
    style={{"--duration":settings.duration+"ms","--light":settings.brightness/100,"--zoom":stop.zoom/100}}>
    <div className="world-shadow" aria-hidden="true" />
    <canvas ref={canvas} aria-hidden="true" className="world-canvas" />
    {(!ready || home) && <Image unoptimized preload className="world-poster" src={"/studio/"+poster+".webp?v=23"} width={home?1320:800} height={home?1320:800} alt=""/>}
    {!ready && id==="experience" && <div className="world-poster still-board">
      {board.map((photo,i)=>{
        const [cx,cy,,height]=shots.experience;
        const unit=100/(height*1.34);
        return <button key={photo.index} type="button" aria-label={photo.caption}
          aria-current={stop.source==="experience" && index===photo.index}
          style={{left:50+(photo.x-cx)*unit+"%",top:50-(photo.y-cy)*unit+"%",width:.474*photo.scale*unit+"%",rotate:-photo.tilt+"deg"}}
          onClick={()=>select("memory",i)}>
          <Image unoptimized src={photo.src} width={426} height={300} alt=""/>
          <span>{photo.caption}</span>
        </button>;
      })}
    </div>}
    {roomStatus==="loading" && <div role="status" className="studio-loading">
      <svg aria-hidden="true" viewBox="0 0 68 44" width="52" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path pathLength="100" d="M4 36V13L32 3L63 13V36L34 42L4 36M32 3V22L4 36M32 22L63 36M14 26V16L27 12V23L14 26M37 21V14L55 19V27L37 21"/>
      </svg><span>{en?"Opening studio…":"Membuka studio…"}</span></div>}
    {id==="models" && !ready && item.slides?.[slideIndex] && <Image className="still-slide" unoptimized src={item.slides[slideIndex]} alt={item.title} width={640} height={360}/>}
    <span ref={hint} className="world-hint" aria-hidden="true"/>
    <div className="world-wash" aria-hidden="true" />
    {cinematic && <button className="cinema-exit" onClick={()=>setCinematic(false)} aria-label={en?"Exit cinematic mode":"Keluar mode sinematik"}><FiX/></button>}
    <header className="world-header">
      <button className="world-sign" onClick={()=>navigate("home")} aria-label={"Studio Imam · "+overview}>
        <span aria-hidden="true"/>Studio Imam
      </button>
      <div className="world-tools">
        {contactStop && <button className="direct-contact" onClick={()=>navigate(contactStop.id)} title={contactStop.title} aria-label={contactStop.title}><FiMail/></button>}
        {ready && collectibles.length>0 && <button className="inspect-trigger" aria-expanded={inspecting}
          title={en?"Studio collection":"Koleksi studio"} aria-label={en?"Studio collection":"Koleksi studio"}
          onClick={()=>lookAt(inspecting?"":collectibles[0])}>{inspecting?<FiX/>:<FiMaximize/>}</button>}
        {paused && !reduced && ready && !preview && <button className="world-resume" title={resumeLabel}
          aria-label={resumeLabel} onClick={()=>{
            pauseMotion();
            preferences.current?.focus({preventScroll:true});
          }}><FiPlay aria-hidden="true"/><span>{resumeLabel}</span></button>}
        {preview?<button onClick={onLanguage}>{language}</button>:
          <a href={localizedPath("/",en?"id":"en")+query+(home?"":locationFor(id,index,panel))} hrefLang={en?"id":"en"}
            aria-label={en?"ID · Bahasa Indonesia":"EN · English"}>{language}</a>}
        <button ref={preferences} onClick={()=>openPanel("atmosphere")} aria-label={themeLabel} title={themeLabel}>{dark?<FiMoon/>:<FiSun/>}</button>
        <button className="world-menu" onClick={()=>openPanel("menu")} aria-label={en?"Quick access and object list":"Akses cepat dan daftar objek"}>
          <FiGrid/><span>{en?"Quick access":"Akses cepat"}</span>
        </button>
        {preview && <button onClick={onExit} aria-label="Tutup pratinjau"><FiX/></button>}
      </div>
    </header>
    {ready && !guiding && <button className="take-photo" aria-label={cameraLabel} title={cameraLabel} onClick={capture}><FiCamera/></button>}
    {photoError && !panel && <span className="snapshot-warning" role="status">{photoError}</span>}
    {intro && ready && home && !instant && <button className="world-skip" onClick={()=>setIntro(false)}>{en?"Skip intro":"Lewati pembuka"}</button>}
    {inspecting?<section className="inspection" aria-label={en?"Studio collection":"Koleksi studio"}>
      <div className="world-direction">
        {collectibles.length>1 && <button onClick={()=>cycle(-1)} aria-label={en?"Previous collectible":"Koleksi sebelumnya"}><FiArrowLeft/></button>}
        <div aria-live="polite"><small>{en?"Drag to rotate":"Seret untuk memutar"} · {pad(collectibles.indexOf(inspect)+1)}/{pad(collectibles.length)}</small>
          <h1>{labels[inspect]}</h1></div>
        {collectibles.length>1 && <button onClick={()=>cycle(1)} aria-label={en?"Next collectible":"Koleksi berikutnya"}><FiArrowRight/></button>}
      </div>
      <div className="inspect-actions">
        {inspect==="Bugle" && <button onClick={()=>openPanel("news")}>{en?"Read the paper":"Baca koran"}</button>}
        {inspect==="Watch" && <button onClick={()=>openPanel("styles")}>{en?"Visual style":"Gaya visual"}</button>}
        {inspect==="Jersey" && <button onClick={()=>chooseStyle("match")}>Match Night</button>}
        {inspect==="Football" && !instant && <button onClick={()=>lookAt("Football")}>{en?"Roll ball":"Gulirkan bola"}</button>}
        {canRead && <button onClick={()=>openPanel("notes")}>{en?"Read notes":"Baca catatan"}</button>}
        {inspect==="Photo" && <button onClick={()=>select("photo")}>{labels.photo}</button>}
        {inspect==="Clock" && <span>Padang · WIB (UTC+7)</span>}
        {inspect==="Clock" && <button onClick={()=>lookAt("Clock")}>{en?"Replay sequence":"Ulangi urutan"}</button>}
        <button onClick={()=>lookAt("")}><FiX/>{en?"Close":"Tutup"}</button>
      </div>
    </section>:<>
    {home?<div className="world-overview" data-focus={!!role}>
      <div className="world-pins">
        {links.map(key=><button key={key} style={anchor(key)} data-stop={key}
          data-guide={["portofolio","experience","skills"].includes(key)}
          className="world-pin" onClick={()=>select(key)} aria-label={stops.find(s=>s.id===key).title}>
          <span>{stops.find(s=>s.id===key).title}</span>
        </button>)}
      </div>
      {links.includes("monitor") && <Leader home />}
      <div className="world-intro">
        <div><FiMapPin aria-hidden="true"/><span>{profile.location}</span></div>
        <h1>{profile.name}</h1>
        <strong>{role?<button className="role-clear" aria-label={en?"Clear role focus":"Hapus fokus posisi"} onClick={()=>{
          setFocus("");if(!preview)history.replaceState(history.state,"",localizedPath("/",lang)+(sample?"?layer=hybrid":""));
        }}>{en?"Focus":"Fokus"} · {role.title}<FiX/></button>:decks.home[0].field}</strong>
        {decks.home[0].background && <p>{decks.home[0].background}</p>}
        {settings.available && <small className="world-available">{en?"Open to opportunities":"Terbuka untuk peluang kerja"}</small>}
        <nav className="world-start" aria-label={en?"Portfolio":"Portofolio"}>
          {projectStop && <button onClick={()=>navigate(projectStop.id)}>{en?"View projects":"Lihat proyek"}<FiArrowRight/></button>}
          {cvStop && <button onClick={()=>navigate(cvStop.id,focusIndex,role?"detail":"quick")}>{en?"Download CV":"Unduh CV"}<FiDownload/></button>}
          {!projectStop && !cvStop && <button onClick={()=>move(1)}>{en?"Explore studio":"Jelajahi studio"}<FiArrowRight/></button>}
        </nav>
      </div>
    </div>:<Callout key={id+"-"+ready} setPanel={openPanel} projectNow={projectable?projectNow:null} {...{player,slideIndex,setSlide,stop,item,index,deck,lang,turn,profile,ready,sound,toggle,audioLabel,volume,setVolume}} />}
    {!guiding && source!=="music" && <MiniPlayer player={player} en={en} open={()=>openPanel("playlist")}/>}
    <footer className="world-footer">
      {guiding?<GuidedTour {...{steps,navigate,en}} loading={roomStatus==="loading"} exit={endTour}/>:<>
      <div className="world-direction">
        <button onClick={()=>move(-1)} disabled={!step} aria-label={en?"Previous object":"Objek sebelumnya"}><FiArrowLeft/></button>
        <button onClick={()=>move(1)} disabled={tour.length<2 && home} aria-label={en?"Next object":"Objek berikutnya"}><FiArrowRight/></button>
        {home && settings.guidedTour && steps.length>1?<button className="guide-start" aria-label={en?"Start guided tour, "+tourSeconds+" seconds":"Mulai tur otomatis, "+tourSeconds+" detik"} onClick={()=>{
          visited.current=true;
          setIntro(false);
          setGuiding(true);
        }}><FiPlay/>{en?"Tour":"Tur"} · {tourSeconds} {en?"sec":"dtk"}</button>:<div className="world-meter" aria-live="polite"><span>{stop.inTour?<>{pad(chapter+1)} <i>/ {pad(tour.length)}</i></>:en?"Object":"Objek"}</span>
          <b>{stop.title}</b></div>}
      </div>
      <div className="world-instruction" aria-hidden="true"><FiChevronsDown/><span>{en?"Scroll or click an object":"Gulir atau klik objek"}</span>
        <span>{en?"Swipe or tap":"Usap atau ketuk"}</span></div>
      <div className="world-utilities">
        {!home && <button onClick={()=>navigate("home")} aria-label={overview} title={overview}><FiHome/></button>}
        {settings.audio && <button aria-pressed={sound} onClick={toggle} aria-label={audioLabel}
          title={audioLabel+" · "+song.title}>{sound?<FiVolume2/>:<FiVolumeX/>}</button>}
        {audioError && <span className="world-audio-error" role="status">{en?"Music unavailable. Try again.":"Musik belum bisa diputar. Coba lagi."}</span>}
      </div>
      </>}
    </footer>
    </>}
    {panel && <WorldDialog key={panel+id+index} {...{panel,portfolio,stops,stop,lang,deck,navigate,decks}}
      controls={{role,automatic,toggleAutomatic,returnRole,cvStop,snapshots,photoError,removePhoto:src=>storePictures(snapshots.filter(p=>p.src!==src)),player,settings,stories,discoveries,enterCinema,styleId,unlocked,chooseStyle,syncMusic,toggleSync,openPanel,
        pages:collectibles.includes("AfterHours")?pages:[],inspect,instant,album:()=>select("photo"),collectibles:ready?collectibles:[],lookAt,
        lamp,setLamp,quality,changeQuality(value){setQuality(value);if(!preview)try{localStorage.setItem("studio-quality",value);}catch{}},mood,lighting,paused,pauseMotion,reduced,volume,setVolume,toggle,audioLabel,audio:settings.audio,roomStatus}}
      item={panel==="direct"?decks.portofolio[entry]:item}
      close={()=>{setPanel("");setLocation(id,index);}}/>}
  </main>;
}
