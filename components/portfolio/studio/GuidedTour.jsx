import { useState, useEffect, useEffectEvent, useRef } from "react";
import { FiArrowLeft, FiArrowRight, FiPause, FiPlay, FiX } from "react-icons/fi";

export function GuidedTour({steps,navigate,exit,en,loading,hold,resume}) {
  const [step,setStep]=useState(0);
  const [manual,setPaused]=useState(false);
  const paused=manual || hold;
  const [elapsed,setElapsed]=useState(0);
  const remaining=useRef({ms:steps[0].ms});
  const pauseButton=useRef(null);
  const current=steps[step];
  const delay=current.travel;
  const advance=(delta,due)=>{
    const next=steps[step+delta];
    if(!next)return exit();
    // The previous effect still needs to subtract elapsed time from its own cue.
    remaining.current={ms:next.ms+next.travel,due};
    setElapsed(0);
    setStep(step+delta);
    navigate(next.id,next.index,"",true);
  };
  const next=useEffectEvent(due=>advance(1,due));
  useEffect(()=>{pauseButton.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{
    if(loading || paused)return;
    const cue=remaining.current;
    let timer,tick,start;
    function stop(){
      if(timer!==undefined){
        clearTimeout(timer);
        clearInterval(tick);
        cue.ms=Math.max(0,cue.ms-(performance.now()-start));
        timer=undefined;
      }
    }
    function schedule(){
      stop();
      if(!document.hidden){
        start=performance.now();
        // Don't accumulate React commit time after every automatic transition.
        // A slow/background tab must still leave time to read the next card.
        if(cue.due!=null){
          cue.ms-=Math.max(0,Math.min(300,start-cue.due));
          cue.due=undefined;
        }
        tick=setInterval(()=>setElapsed(current.ms+delay-cue.ms+performance.now()-start),250);
        timer=setTimeout(()=>{clearInterval(tick);timer=undefined;next(start+cue.ms);},cue.ms);
      }
    }
    schedule();
    document.addEventListener("visibilitychange",schedule);
    return ()=>{stop();document.removeEventListener("visibilitychange",schedule);};
  },[step,loading,paused,current.ms,delay]);
  const left=Math.max(0,Math.ceil((steps.slice(step).reduce((n,c)=>n+c.ms+c.travel,0)-elapsed)/1000));
  return <div className="world-direction guide-bar" role="group" aria-label={en?"Guided tour":"Tur otomatis"}>
    <span><time role="timer">{step+1}/{steps.length} · {left}s</time><b aria-live="polite">{current.title}</b></span>
    <button disabled={!step} onClick={()=>advance(-1)} aria-label={en?"Previous stop":"Tahap sebelumnya"}><FiArrowLeft/></button>
    <button ref={pauseButton} onClick={()=>{resume();setPaused(!paused);}} aria-label={paused?(en?"Resume tour":"Lanjutkan tur"):(en?"Pause tour":"Jeda tur")}>{paused?<FiPlay/>:<FiPause/>}</button>
    <button onClick={()=>advance(1)} aria-label={en?"Next stop":"Tahap berikutnya"}><FiArrowRight/></button>
    <button onClick={exit} aria-label={en?"End tour":"Akhiri tur"}><FiX/></button>
  </div>;
}
