import { useMemo, useEffect, useEffectEvent, useRef, useState } from "react";
import { createSoundscape, studioMix } from "./soundscape";
import { builtInMusic } from "@/lib/studioTour.mjs";
import { storageOrigin } from "@/lib/portfolioImages.mjs";

export function useRoom(canvas,state,choose) {
  const [status,setStatus]=useState("loading");
  const enabled=!state.defer && !!state.quality && state.quality!=="still";
  const room=useRef(null);
  const pick=useEffectEvent(choose);
  const sync=useEffectEvent(()=>room.current?.update(state));
  useEffect(()=>{
    if(!enabled)return;
    const surface=canvas.current;
    const reset=requestAnimationFrame(()=>setStatus("loading"));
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
    // Give new visitors a chance to opt out before requesting the scene.
    const start=setTimeout(init,650);
    return ()=>{
      cancelAnimationFrame(reset);
      clearTimeout(start);
      clearTimeout(timeout);
      surface.removeEventListener("webglcontextrestored",init);
      controller?.abort();
      room.current?.dispose();
      room.current=null;
    };
  },[canvas,enabled,state.retryRoom]);
  useEffect(()=>{sync();},[state]);
  return state.defer || state.quality==="still"?"still":status;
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
      const card=event.target.closest(".world-note");
      if(card && card.scrollHeight>card.clientHeight+1)return;
      event.preventDefault();
      const time=performance.now();
      if(time-previous>170 || Math.sign(total)!==Math.sign(event.deltaY)) total=0;
      previous=time;
      if(time<locked || Math.abs(total)>=35) return;
      total+=event.deltaY*(event.deltaMode?36:1);
      if(Math.abs(total)>=35) {move(Math.sign(total));locked=time+370;}
    },{signal,passive:false});
    area.addEventListener("touchstart",event=>{
      const card=event.target.closest(".world-note");
      if(card && card.scrollHeight>card.clientHeight+1){touch=null;return;}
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
      const card=event.target.closest(".world-note");
      if(card && card.scrollHeight>card.clientHeight+1 && ["PageDown","PageUp","ArrowUp","ArrowDown"].includes(event.key))return;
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
  const [mix,setMix]=useState(()=>studioMix(settings.volume));
  const [audioReady,setAudioReady]=useState(false);
  const [muted,setMuted]=useState(false);
  const fxLevel=settings.audio && !muted && mix.fxOn?mix.effects:0;
  const roomLevel=settings.audio && !muted && settings.ambience && mix.roomOn?mix.ambience:0;
  const roomEnabled=roomLevel>0;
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
        if(prefs.mix)setMix(studioMix(settings.volume,prefs.mix));
        if(typeof prefs.id==="string")setChoice(prefs.id);
        setShuffle(prefs.shuffle===true);
        setRepeat(prefs.repeat===true);
      }catch{}
      setLoaded(true);
    });
    return ()=>cancelAnimationFrame(frame);
  },[preview,setVolume,settings.volume]);
  useEffect(()=>{
    if(preview || !loaded) return;
    try {localStorage.setItem(playerKey,JSON.stringify({volume,mix,shuffle,repeat,id:current.local?undefined:current.id}));}catch{}
  },[volume,mix,shuffle,repeat,current,loaded,preview]);

  // Music, navigation and the room share one context, never a volume or pause switch.
  function activate(){
    if(!settings.audio || document.hidden || !window.AudioContext)return;
    if(!audio.current)try{
      audio.current=new AudioContext();
      effects.current=createSoundscape(audio.current);
      effects.current.mix(fxLevel,roomLevel);
      setAudioReady(true);
    }catch{return;}
    if(audio.current.state!=="running")audio.current.resume().catch(()=>{});
  }
  const unlock=useEffectEvent(activate);
  const needsGesture=settings.audio && (roomEnabled || fxLevel>0);
  useEffect(()=>{
    if(!needsGesture)return;
    // A wheel event alone may not unlock Web Audio. Prepare it on a real gesture.
    function gesture(){
      if(audio.current?.state!=="running")unlock();
    }
    window.addEventListener("pointerup",gesture,true);
    window.addEventListener("keydown",gesture,true);
    return ()=>{
      window.removeEventListener("pointerup",gesture,true);
      window.removeEventListener("keydown",gesture,true);
    };
  },[needsGesture]);
  function changeMix(values){
    activate();
    setMix(previous=>({...previous,...values}));
  }
  useEffect(()=>{
    effects.current?.mix(fxLevel,roomLevel);
    if(track.current)track.current.muted=muted;
    if(fade.current?.previous)fade.current.previous.muted=muted;
  },[fxLevel,roomLevel,audioReady,muted]);
  useEffect(()=>{
    function shortcut(event){
      if(event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.isContentEditable || event.target.closest("input,select,textarea") || event.key.toLowerCase()!=="m")return;
      setMuted(value=>!value);
    }
    if(settings.audio)window.addEventListener("keydown",shortcut);
    return ()=>window.removeEventListener("keydown",shortcut);
  },[settings.audio]);
  useEffect(()=>{
    if(audioReady && roomEnabled)return effects.current?.ambient(mood);
  },[audioReady,roomEnabled,mood]);
  useEffect(()=>{
    function visibility(){
      const ctx=audio.current;
      if(!ctx)return;
      if(document.hidden)ctx.suspend().catch(()=>{});
      else ctx.resume().catch(()=>{});
    }
    document.addEventListener("visibilitychange",visibility);
    return ()=>document.removeEventListener("visibilitychange",visibility);
  },[]);

  function cancelFade(){
    if(!fade.current)return;
    cancelAnimationFrame(fade.current.frame);
    fade.current.previous?.pause();
    fade.current=null;
  }
  function pause(){
    cancelFade();
    track.current?.pause();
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
    song.muted=muted;
    if(!autoplay){previous?.pause();pause();return;}
    activate();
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
      if(fxLevel)effects.current?.play("needle");
    }
    const cross=previous && !previous.paused;
    if(cross){
      const before=previous.volume;
      song.volume=0;
      const at=performance.now();
      function ramp(now){
        const fraction=Math.min(1,Math.max(0,(now-at)/380));
        song.volume=fade.current.target*fraction;
        previous.volume=before*(1-fraction);
        if(fraction===1){previous.pause();fade.current=null;}
        else fade.current.frame=requestAnimationFrame(ramp);
      }
      fade.current={previous,target:volume/100,frame:requestAnimationFrame(ramp)};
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
      if(document.hidden){cancelFade();song.pause();return;}
      song.play().catch(e=>{if(e.name!=="AbortError" && song===track.current)fail();});
    }
    const ended=()=>{if(song===track.current)finish();};
    function skipSilence(){
      if(current.id==="stay" && song.duration>260 && !song.paused && song.currentTime>=song.duration-17)ended();
    }
    song.addEventListener("timeupdate",skipSilence);
    song.addEventListener("ended",ended);
    song.addEventListener("error",fail);
    document.addEventListener("visibilitychange",visibility);
    return ()=>{
      song.removeEventListener("ended",ended);
      song.removeEventListener("timeupdate",skipSilence);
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
    if(fade.current)fade.current.target=volume/100;
    else if(track.current)track.current.volume=volume/100;
  },[volume,sound]);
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
    if(!fxLevel || document.hidden)return;
    if(!audio.current && navigator.userActivation?.hasBeenActive===false)return;
    activate();
    if(audio.current?.state==="running" || navigator.userActivation?.isActive)effects.current?.play(id);
  }
  function seek(time){if(track.current)track.current.currentTime=time;}
  const toggle=()=>sound?pause():start(current);
  return {muted,setMuted,analyser,sound,play,pause,toggle,mix,changeMix,audioError,current,playlist,addLocal,removeLocal,shuffle,setShuffle,repeat,setRepeat,skip,start,track,seek};
}
