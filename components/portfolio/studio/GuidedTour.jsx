import { useState, useEffect, useEffectEvent, useRef } from "react";
import { FiArrowLeft, FiArrowRight, FiPause, FiPlay, FiX } from "react-icons/fi";

export function GuidedTour({steps,navigate,exit,en,loading}) {
  const [step,setStep]=useState(0);
  const [paused,setPaused]=useState(false);
  const remaining=useRef({ms:steps[0].ms});
  const pauseButton=useRef(null);
  const current=steps[step];
  const advance=delta=>{
    const next=steps[step+delta];
    if(!next)return exit();
    // The previous effect still needs to subtract elapsed time from its own cue.
    remaining.current={ms:next.ms};
    setStep(step+delta);
    navigate(next.id,next.index,"",true);
  };
  const next=useEffectEvent(()=>advance(1));
  useEffect(()=>{pauseButton.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{
    if(loading || paused)return;
    const cue=remaining.current;
    let timer,start;
    function stop(){
      if(timer!==undefined){
        clearTimeout(timer);
        cue.ms=Math.max(0,cue.ms-(performance.now()-start));
        timer=undefined;
      }
    }
    function schedule(){
      stop();
      if(!document.hidden){
        start=performance.now();
        timer=setTimeout(()=>{timer=undefined;next();},cue.ms);
      }
    }
    schedule();
    document.addEventListener("visibilitychange",schedule);
    return ()=>{stop();document.removeEventListener("visibilitychange",schedule);};
  },[step,loading,paused]);
  return <div className="world-direction guide-bar" role="group" aria-label={en?"Guided tour":"Tur otomatis"}>
    <span aria-live="polite">{step+1} / {steps.length} <b>{current.title}</b></span>
    <button disabled={!step} onClick={()=>advance(-1)} aria-label={en?"Previous stop":"Tahap sebelumnya"}><FiArrowLeft/></button>
    <button ref={pauseButton} onClick={()=>setPaused(!paused)} aria-label={paused?(en?"Resume tour":"Lanjutkan tur"):(en?"Pause tour":"Jeda tur")}>{paused?<FiPlay/>:<FiPause/>}</button>
    <button onClick={()=>advance(1)} aria-label={en?"Next stop":"Tahap berikutnya"}><FiArrowRight/></button>
    <button onClick={exit} aria-label={en?"End tour":"Akhiri tur"}><FiX/></button>
  </div>;
}
