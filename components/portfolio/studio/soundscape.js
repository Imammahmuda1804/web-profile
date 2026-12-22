export function studioMix(defaultVolume,saved={}){
  const clamp=(value,fallback)=>Number.isFinite(value)?Math.max(0,Math.min(100,value)):fallback;
  return {
    effects:clamp(saved.effects,defaultVolume),ambience:clamp(saved.ambience,30),
    fxOn:saved.fxOn!==false,roomOn:saved.roomOn===true,
  };
}

// Short one-shots and filtered room tone share one user-activated audio context.
export function createSoundscape(ctx) {
  const fx=ctx.createGain(),room=ctx.createGain();
  for(const bus of [fx,room]){
    bus.gain.value=0;
    bus.connect(ctx.destination);
  }
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  function rustle(frequency) {
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    source.buffer=noise;
    source.loop=true;
    filter.type="lowpass";
    filter.frequency.value=frequency;
    source.connect(filter);
    return {source,output:filter};
  }
  let side=0;
  function hit(frequency,end,level,length,delay=0,pan=side,bus=fx) {
    const start=ctx.currentTime+delay;
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(level,start+Math.min(.018,length*.18));
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    const panner=ctx.createStereoPanner?.();
    if(panner){panner.pan.value=pan;gain.connect(panner).connect(bus);}
    else gain.connect(bus);
    const source=end?ctx.createOscillator():rustle(frequency);
    if(end) {
      source.frequency.setValueAtTime(frequency,start);
      source.frequency.exponentialRampToValueAtTime(end,start+length);
      source.connect(gain);
    } else source.output.connect(gain);
    const node=end?source:source.source;
    node.start(start);
    node.stop(start+length);
    node.onended=()=>{gain.disconnect();panner?.disconnect();};
  }
  return {
    mix(effects,ambience){
      for(const [bus,volume,ramp] of [[fx,effects,.012],[room,ambience,.06]]){
        bus.gain.cancelScheduledValues(ctx.currentTime);
        if(!volume)bus.gain.setValueAtTime(0,ctx.currentTime);
        else bus.gain.setTargetAtTime(volume/100,ctx.currentTime,ramp);
      }
    },
    play(id) {
      side=({portofolio:.62,cv:.55,clock:.72,photo:-.13,game:-.58,models:.62,keys:-.16,lamp:-.67,needle:.37,kick:.36})[id]||0;
      switch(id) {
        case "kick":hit(148,56,.22,.13);hit(600,0,.19,.22);break;
        case "portofolio":hit(580,0,.63,.51);hit(165,83,.42,.17,.26);hit(3400,0,.17,.28,.36);break;
        case "cv":for(let i=0;i<4;i++) hit(220,730,.1,.085,i*.071);hit(1800,0,.34,.33,.2);break;
        case "certifications":case "paper":hit(3300,0,.3,.24);hit(1900,0,.23,.18,.06);break;
        case "clock":hit(1350,0,.22,.034);hit(923,940,.058,.17,.09);hit(1590,0,.19,.045,.28);break;
        case "photo":hit(4100,0,.48,.047);hit(150,95,.31,.05,.055);break;
        case "game":hit(392,392,.08,.16);hit(659,659,.09,.22,.09);break;
        case "models":hit(380,0,.31,.21);hit(218,105,.15,.094,.09);break;
        case "experience":hit(2450,0,.12,.10);hit(930,330,.12,.065,.084);break;
        case "skills":hit(840,420,.075,.08);hit(1280,720,.046,.093,.083);break;
        case "connect":hit(562,564,.046,.13);hit(748,750,.041,.17,.098);break;
        case "keys":hit(1650,0,.17,.055);hit(570,240,.04,.039);break;
        case "needle":hit(5800,0,.13,.45);hit(390,133,.1,.1);break;
        case "lamp":hit(840,175,.21,.045);hit(1700,0,.22,.044,.036);break;
        default:hit(490,178,.12,.079);
      }
    },
    ambient(mood) {
      // A continuous band-pass crowd bed sounds like rain. Use only pitched
      // stadium percussion, with its own bus so switching weather cuts the tail.
      if(mood==="match"){
        const stadium=ctx.createGain();
        stadium.connect(room);
        function drums(){
          if(document.hidden || ctx.state!=="running")return;
          hit(142,79,.08,.22,0,-.42,stadium);
          hit(142,79,.067,.23,.35,.3,stadium);
        }
        drums();
        const timer=setInterval(drums,9400);
        return ()=>{clearInterval(timer);stadium.disconnect();};
      }
      const [cutoff,gain]=({
        rain:[3900,.16],drizzle:[2700,.075],city:[240,.082],
      })[mood] || [390,.055];
      const {source,output}=rustle(cutoff);
      const level=ctx.createGain();
      level.gain.value=0;
      level.gain.setTargetAtTime(gain,ctx.currentTime,.12);
      output.connect(level).connect(room);
      source.start();
      const birds=mood==="morning"?setInterval(()=>{
        if(document.hidden || ctx.state!=="running") return;
        hit(1930,3250,.038,.28,0,-.52,room);
        hit(3070,2540,.028,.19,.29,-.35,room);
      },8000):null;
      return ()=>{
        clearInterval(birds);level.gain.cancelScheduledValues(ctx.currentTime);
        level.gain.setTargetAtTime(0,ctx.currentTime,.08);
        source.stop(ctx.currentTime+.4);
        source.onended=()=>level.disconnect();
      };
    },
  };
}
