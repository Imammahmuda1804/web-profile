import { useMemo, useEffect, useEffectEvent, useRef, useState } from "react";
import { createSoundscape } from "./soundscape";
import { builtInMusic } from "@/lib/studioTour.mjs";
import { storageOrigin } from "@/lib/portfolioImages.mjs";

export function useRoom(canvas,state,choose) {
  const [status,setStatus]=useState("loading");
  const room=useRef(null);
  const pick=useEffectEvent(choose);
  const sync=useEffectEvent(()=>room.current?.update(state));
  useEffect(()=>{
    const surface=canvas.current;
    let controller;
    // Keep navigation available on slow connections even if the model is still loading.
    const timeout=setTimeout(()=>setStatus("fallback"),4000);
    function lost() {
      controller.abort();
      room.current?.dispose();
      room.current=null;
      clearTimeout(timeout);
      setStatus("fallback");
    }
    async function init() {
      controller=new AbortController();
      const signal=controller.signal;
      try {
        if(!surface.getContext("webgl2",{alpha:true,antialias:true})) return lost();
        const {createRoom}=await import("./room");
        signal.throwIfAborted();
        const view=await createRoom(surface,(...args)=>pick(...args),lost,signal);
        if(signal.aborted) return view.dispose();
        room.current=view;
        sync();
        surface.parentElement?.style.setProperty("--load","100");
        requestAnimationFrame(()=>{
          if(signal.aborted) return;
          clearTimeout(timeout);
          setStatus("ready");
        });
      } catch(error) {
        if(signal.aborted) return;
        console.warn("Studio WebGL",error);
        lost();
      }
    }
    surface.addEventListener("webglcontextrestored",init);
    init();
    return ()=>{
      clearTimeout(timeout);
      surface.removeEventListener("webglcontextrestored",init);
      controller.abort();
      room.current?.dispose();
      room.current=null;
    };
  },[canvas]);
  useEffect(()=>{sync();},[state]);
  return status;
}

// One wheel gesture advances a single stop, including trackpad inertia.
export function useControls(root,step,home,turn,blocked) {
  const move=useEffectEvent(step);
  const overview=useEffectEvent(home);
  const page=useEffectEvent(turn);
  useEffect(()=>{
    if(blocked) return;
    const area=root.current;
    const controller=new AbortController();
    const signal=controller.signal;
    let previous=0,total=0,locked=0,touch;
    area.addEventListener("wheel",event=>{
      if(event.ctrlKey || event.metaKey || Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
      event.preventDefault();
      const time=performance.now();
      if(time-previous>170 || Math.sign(total)!==Math.sign(event.deltaY)) total=0;
      previous=time;
      if(time<locked || Math.abs(total)>=35) return;
      total+=event.deltaY*(event.deltaMode?36:1);
      if(Math.abs(total)>=35) {move(Math.sign(total));locked=time+370;}
    },{signal,passive:false});
    area.addEventListener("touchstart",event=>{
      touch=!event.target.closest(".world[data-inspecting=true] canvas") && event.touches.length===1 && !event.target.closest("input")?event.touches[0]:null;
    },{signal,passive:true});
    area.addEventListener("touchend",event=>{
      if(!touch) return;
      const x=touch.clientX-event.changedTouches[0].clientX;
      const y=touch.clientY-event.changedTouches[0].clientY;
      touch=null;
      if(Math.max(Math.abs(x),Math.abs(y))<42) return;
      if(event.cancelable) event.preventDefault();
      if(Math.abs(x)>Math.abs(y)) page(Math.sign(x));
      else move(Math.sign(y));
    },{signal,passive:false});
    window.addEventListener("keydown",event=>{
      if(event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || event.target.closest("input,textarea,select")) return;
      switch(event.key) {
        case "PageDown": case "ArrowDown": move(1);break;
        case "PageUp": case "ArrowUp": move(-1);break;
        case "ArrowRight": page(1);break;
        case "ArrowLeft": page(-1);break;
        case "Home": case "Escape": overview();break;
        default: return;
      }
      event.preventDefault();
    },{signal});
    return ()=>controller.abort();
  },[root,blocked]);
}

const playerKey="studio-player-v1";
const builtin=builtInMusic[0];
function songUrl(song) {
  if(song.local) return song.url;
  return builtInMusic.find(s=>s.id===song.id)?.url || storageOrigin()+"/storage/v1/object/public/studio-music/"+song.id+".mp3";
}

export function useSound(settings,mood,volume,setVolume,songs,preview) {
  const [sound,setSound]=useState(false);
  const [audioError,setAudioError]=useState(false);
  const [choice,setChoice]=useState("");
  const [personal,setPersonal]=useState([]);
  const [repeat,setRepeat]=useState(false);
  const [shuffle,setShuffle]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const analyser=useRef(null);
  const audio=useRef(null),effects=useRef(null),track=useRef(null),urls=useRef(new Set());
  const fade=useRef(null);
  const playlist=useMemo(()=>[...songs,...personal],[songs,personal]);
  const current=playlist.find(s=>s.id===choice) || playlist[0] || builtin;

  useEffect(()=>{
    if(preview) return;
    const frame=requestAnimationFrame(()=>{
      try{
        const prefs=JSON.parse(localStorage.getItem(playerKey) || "{}");
        if(Number.isFinite(prefs.volume))setVolume(Math.max(0,Math.min(100,prefs.volume)));
        if(typeof prefs.id==="string")setChoice(prefs.id);
        setShuffle(prefs.shuffle===true);
        setRepeat(prefs.repeat===true);
      }catch{}
      setLoaded(true);
    });
    return ()=>cancelAnimationFrame(frame);
  },[preview,setVolume]);
  useEffect(()=>{
    if(preview || !loaded) return;
    try {localStorage.setItem(playerKey,JSON.stringify({volume,shuffle,repeat,id:current.local?undefined:current.id}));}catch{}
  },[volume,shuffle,repeat,current,loaded,preview]);

  function cancelFade(){
    if(!fade.current)return;
    cancelAnimationFrame(fade.current.frame);
    fade.current.previous?.pause();
    fade.current=null;
  }
  function pause(){
    cancelFade();
    track.current?.pause();
    effects.current?.volume(0);
    setSound(false);
  }
  function start(next,autoplay=true){
    if(!settings.audio)return;
    setChoice(next.id);
    setAudioError(false);
    cancelFade();
    let song=track.current;
    const url=songUrl(next);
    const previous=song?.getAttribute("src")!==url?song:null;
    if(!song || previous){
      song=new Audio();
      analyser.current=null;
      song.preload="none";
      song.src=url;
      track.current=song;
    }
    if(!autoplay){previous?.pause();pause();return;}
    if(window.AudioContext && !audio.current)try{
      audio.current=new AudioContext();
    }catch{/* Continue with HTML audio if a context cannot be created. */}
    if(audio.current){
      if(!analyser.current && (next.local || new URL(url,location.href).origin===location.origin)){
        try{
          const meter=audio.current.createAnalyser();
          meter.fftSize=256;
          meter.smoothingTimeConstant=.68;
          const source=audio.current.createMediaElementSource(song);
          source.connect(audio.current.destination);
          source.connect(meter);
          analyser.current=meter;
        }catch{/* Native playback remains available without a meter. */}
      }
      effects.current ??= createSoundscape(audio.current);
      effects.current.volume(settings.volume*volume/3500);
      effects.current.play("needle");
      audio.current.resume().catch(()=>{});
    }
    const cross=previous && !previous.paused;
    if(cross){
      const before=previous.volume;
      song.volume=0;
      const at=performance.now();
      function ramp(now){
        const fraction=Math.min(1,Math.max(0,(now-at)/380));
        song.volume=volume/100*fraction;
        previous.volume=before*(1-fraction);
        if(fraction===1){previous.pause();fade.current=null;}
        else fade.current.frame=requestAnimationFrame(ramp);
      }
      fade.current={previous,frame:requestAnimationFrame(ramp)};
    }else song.volume=volume/100;
    if(song.error)song.load();
    song.play().then(()=>{
      if(track.current===song)setSound(!song.paused);
    }).catch(error=>{
      if(track.current===song && error.name!=="AbortError"){pause();setAudioError(true);}
    });
  }
  function skip(delta,ended=false){
    const length=playlist.length;
    const jump=shuffle && length>1?1+Math.floor(Math.random()*(length-1)):delta;
    const next=ended && repeat?current:playlist[(playlist.indexOf(current)+jump+length)%length];
    if(current===next && track.current)track.current.currentTime=0;
    start(next,sound || ended);
  }
  const finish=useEffectEvent(()=>skip(1,true));
  useEffect(()=>{
    const song=track.current;
    if(!sound || !song) return;
    function fail(){cancelFade();song.pause();setAudioError(true);setSound(false);}
    function visibility(){
      if(document.hidden){cancelFade();song.pause();audio.current?.suspend().catch(()=>{});return;}
      audio.current?.resume().catch(()=>{});
      song.play().catch(e=>{if(e.name!=="AbortError" && song===track.current)fail();});
    }
    const ended=()=>finish();
    song.addEventListener("ended",ended);
    song.addEventListener("error",fail);
    document.addEventListener("visibilitychange",visibility);
    return ()=>{
      song.removeEventListener("ended",ended);
      song.removeEventListener("error",fail);
      document.removeEventListener("visibilitychange",visibility);
    };
  },[sound,current]);
  useEffect(()=>{
    const media=urls.current;
    return ()=>{
      cancelFade();
      track.current?.pause();
      track.current=null;
      audio.current?.close();
      audio.current=effects.current=null;
      media.forEach(url=>URL.revokeObjectURL(url));
      media.clear();
    };
  },[]);
  useEffect(()=>{
    if(track.current && !fade.current)track.current.volume=volume/100;
    effects.current?.volume(sound?volume*settings.volume/3500:0);
  },[volume,settings,sound]);
  useEffect(()=>{
    if(sound && settings.ambience && settings.volume)return effects.current?.ambient(mood);
  },[sound,mood,settings]);
  function addLocal(files){
    const additions=Array.from(files).filter(f=>f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac)$/i.test(f.name)).map(file=>{
      const url=URL.createObjectURL(file);
      urls.current.add(url);
      return {local:true,title:file.name.replace(/\.[^.]+$/,""),id:url,url};
    });
    if(!additions.length){setAudioError(true);return;}
    setPersonal(old=>old.concat(additions));
    start(additions[0]);
  }
  function removeLocal(item){
    if(!urls.current.has(item.url))return;
    if(item===current)start(songs[0],sound);
    if(fade.current?.previous?.src===item.url){cancelFade();track.current.volume=volume/100;}
    URL.revokeObjectURL(item.url);
    urls.current.delete(item.url);
    setPersonal(old=>old.filter(s=>s!==item));
  }
  function play(id){
    if(sound && !document.hidden && settings.volume)effects.current?.play(id);
  }
  function seek(time){if(track.current)track.current.currentTime=time;}
  const toggle=()=>sound?pause():start(current);
  return {analyser,sound,play,pause,toggle,audioError,current,playlist,addLocal,removeLocal,shuffle,setShuffle,repeat,setRepeat,skip,start,track,seek};
}
