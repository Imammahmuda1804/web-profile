import {useEffect,useState,useRef} from "react";
import {FiSkipBack,FiSkipForward,FiPlay,FiPause,FiShuffle,FiRepeat,FiX,FiMusic,FiList,FiVolume2,FiVolumeX} from "react-icons/fi";

function MixChannel({en,label,level,change,active,toggle,action,children}){
  const muted=!active && !action;
  const name=label==="Lingkungan"?"suara lingkungan":label.toLowerCase();
  const hint=action || ((active?(en?"Mute ":"Matikan "):(en?"Enable ":"Aktifkan "))+name);
  return <div className="mix-channel" data-muted={muted}>
    <label className="world-volume"><span>{label}</span>
      <input aria-label={en?label+" volume":"Volume "+name} type="range" min="0" max="100" value={level}
        aria-valuetext={level+"%"} onChange={e=>change(e.target.valueAsNumber)}/>
      <output>{muted?(en?"Off":"Mati"):level+"%"}</output>
    </label>
    <button type="button" title={hint} aria-label={hint} data-active={active} onClick={toggle}>
      {children || (active?<FiVolume2/>:<FiVolumeX/>)}
    </button>
  </div>;
}

export function Mixer({en,controls}){
  const {player,volume,setVolume,audioLabel,settings}=controls;
  const {mix,changeMix,sound}=player;
  function channel(label,key,flag){
    const active=mix[flag] && mix[key]>0;
    return <MixChannel {...{en,label,active}} level={mix[key]}
      change={value=>changeMix({[key]:value,[flag]:value>0})}
      toggle={()=>changeMix({[flag]:!active,[key]:mix[key] || 30})}/>;
  }
  return <fieldset className="studio-mix">
    <legend>{en?"Audio":"Suara"}</legend>
    <MixChannel en={en} label={en?"Music":"Musik"} level={volume} change={setVolume} active={sound}
      toggle={player.toggle} action={audioLabel}>{sound?<FiPause/>:<FiPlay/>}</MixChannel>
    {channel(en?"Sound effects":"Efek suara","effects","fxOn")}
    {settings.ambience && channel(en?"Ambience":"Lingkungan","ambience","roomOn")}
    <p>{en?"The pause button only pauses music.":"Tombol jeda hanya berlaku untuk musik."}</p>
  </fieldset>;
}

function Meter({player}){
  const canvas=useRef(null);
  const {analyser,current}=player;
  useEffect(()=>{
    const node=analyser.current,ctx=canvas.current?.getContext("2d");
    if(!node || !ctx)return;
    const values=new Uint8Array(node.frequencyBinCount);
    let timer;
    function draw(){
      clearTimeout(timer);
      if(document.hidden)return;
      node.getByteFrequencyData(values);
      ctx.clearRect(0,0,42,36);
      ctx.fillStyle=getComputedStyle(ctx.canvas).color;
      for(let i=0;i<5;i++){
        const h=4+Math.round(values[1<<i]/255*32);
        ctx.fillRect(2+i*8,(36-h)/2,5,h);
      }
      timer=setTimeout(draw,66);
    }
    draw();
    document.addEventListener("visibilitychange",draw);
    return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",draw);};
  },[analyser,current]);
  return <canvas ref={canvas} aria-hidden="true" width="42" height="36" style={{width:21,height:18}}/>;
}

const clock=n=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
export function Transport({player,en,open}){
  const {track,sound,current,skip,toggle,shuffle,setShuffle,repeat,setRepeat}=player;
  const [[time,length],set]=useState([0,0]);
  useEffect(()=>{
    const audio=track.current;
    function progress(){
      set([audio?.currentTime || 0,Number.isFinite(audio?.duration)?audio.duration:0]);
    }
    const frame=requestAnimationFrame(progress);
    audio?.addEventListener("timeupdate",progress);
    audio?.addEventListener("durationchange",progress);
    return ()=>{
      cancelAnimationFrame(frame);
      audio?.removeEventListener("timeupdate",progress);
      audio?.removeEventListener("durationchange",progress);
    };
  },[sound,current,track]);
  return <div className="record-controls">
    <label className="world-volume">{clock(time)}
      <input aria-label={en?"Playback position":"Posisi pemutaran"} type="range" min={0} step={.1} max={length} value={Math.min(time,length)} disabled={!length}
        onChange={e=>{player.seek(e.target.valueAsNumber);}}/>{clock(length)}
    </label>
    <div>
      <button aria-pressed={shuffle} aria-label={en?"Shuffle":"Acak"} onClick={()=>setShuffle(!shuffle)}><FiShuffle/></button>
      <button aria-label={en?"Previous track":"Lagu sebelumnya"} onClick={()=>skip(-1)}><FiSkipBack/></button>
      <button className="record-toggle" aria-label={sound?(en?"Pause":"Jeda"):(en?"Play":"Putar")} onClick={toggle}>{sound?<FiPause/>:<FiPlay/>}</button>
      <button aria-label={en?"Next track":"Lagu berikutnya"} onClick={()=>skip(1)}><FiSkipForward/></button>
      <button aria-pressed={repeat} aria-label={en?"Repeat one":"Ulangi lagu"} onClick={()=>setRepeat(!repeat)}><FiRepeat/></button>
      {open && <button aria-label={en?"Playlist and local music":"Playlist dan musik lokal"} onClick={open}><FiList/></button>}
    </div>
  </div>;
}

export function Playlist({player,en}){
  const {addLocal,removeLocal,current,playlist,start,sound,toggle}=player;
  return <section className="record-list">
    <Transport {...{en,player}}/>
    {playlist.map(s=><div className="record-row" key={s.id}>
      <button aria-current={current===s} onClick={()=>current===s?toggle():start(s)}>
        {current===s && sound?<FiPause/>:<FiPlay/>}
        <span>{s.title}<small>{s.local?(en?"This tab":"Tab ini"):s.meta}</small></span>
      </button>
      {s.local && <button aria-label={(en?"Remove ":"Hapus ")+s.title} onClick={()=>removeLocal(s)}><FiX/></button>}
    </div>)}
    <label>{en?"Play from this device":"Putar dari perangkat ini"}
      <input type="file" accept="audio/*" multiple onChange={e=>{addLocal(e.target.files);e.target.value="";}}/>
    </label>
    <p>{en?"Local tracks stay in this tab and are never uploaded.":"Lagu dari perangkat hanya diputar di tab ini dan tidak diunggah."}</p>
    {player.audioError && <p role="alert">{en?"Unable to play this file.":"Berkas ini tidak bisa diputar."}</p>}
  </section>;
}

export function MiniPlayer({player,en,open}){
  const [hidden,setHidden]=useState(false);
  if(!player.sound)return null;
  return <div className="record-mini">
    {hidden?<button onClick={()=>setHidden(false)} aria-label={en?"Show player":"Tampilkan pemutar"}><FiMusic/></button>:<>
      <button onClick={open} aria-label={"Playlist · "+player.current.title}>{player.visualize && (player.current.local || player.current.url?.startsWith("/"))?<Meter player={player}/>:<FiMusic/>}<span>{player.current.title}</span></button>
      <button aria-label={en?"Next track":"Lagu berikutnya"} onClick={()=>player.skip(1)}><FiSkipForward/></button>
      <button aria-label={en?"Hide player":"Sembunyikan pemutar"} onClick={()=>setHidden(true)}><FiX/></button>
    </>}
  </div>;
}
