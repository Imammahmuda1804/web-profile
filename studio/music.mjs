import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../public/studio/',import.meta.url)), sr=44100, TAU=2*Math.PI;
let seed=4217;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const hz=n=>440*2**((n-69)/12);
const {sin,exp,pow,cos}=Math;
function studio(name,bpm,bars,space){
 const beat=60/bpm, seconds=bars*4*beat+2.6,N=Math.ceil(sr*seconds),L=new Float32Array(N),R=new Float32Array(N),sendL=new Float32Array(N),sendR=new Float32Array(N);
 const mix=(pos,dur,pan,gain,wet,fn)=>{
   const p=Math.floor(sr*(pos*beat+.055)),l=cos((pan+1)*Math.PI/4)*gain,r=sin((pan+1)*Math.PI/4)*gain;
   for(let j=0;j<dur*sr&&p+j<N;j++){
     const i=p+j,t=j/sr,v=fn(t,j)*Math.min(1,(dur-t)*42);
     L[i]+=v*l;R[i]+=v*r;sendL[i]+=wet*v*l;sendR[i]+=wet*v*r;
   }
 };
 function key(at,n,len=1,g=.14,pan=0,kind="felt"){
   const f=hz(n),w=TAU*f,hold=beat*len,ph=rnd()*TAU;
   let low=0,prev=0;
   if(kind==="bass")return mix(at,hold+.35,0,g,.04,t=>{
     const x=w*t-.09*exp(-18*t);
     return (1-exp(-100*t))*exp(-.66*t-12*Math.max(0,t-hold))*(sin(x)+.24*sin(2*x+.08)+.11*exp(-3*t)*sin(3*x)+.08*exp(-6*t)*sin(4*x))
   });
   if(kind==="pad")return mix(at,hold+3.2,pan,g,.83,t=>{
     const x=w*t+.021*sin(3*t+ph);
     return (1-exp(-2.5*t))*exp(-1.9*Math.max(0,t-hold))*(.52*sin(.9983*x+ph)+.58*sin(x+.3)+.18*sin(2.001*x+ph)+.09*sin(3.003*x+1.8)+.06*sin(4.02*x))*(.9+.1*sin(1.7*t+ph))
   });
   if(kind==="gong")return mix(at,2.55,pan,g,.78,t=>{
     const x=w*t+.14*exp(-45*t);
     return (1-exp(-610*t))*(exp(-3.4*t)*(.8*sin(x)+.29*sin(1.008*x)+.31*sin(2.014*x)*exp(-2*t))+.26*exp(-7.3*t)*sin(x*2.69)+.12*exp(-11*t)*sin(x*3.92)+.11*exp(-23*t)*sin(x*5.23)+.12*exp(-40*t)*sin(x*6.68))
   });
   if(kind==="flute")return mix(at,hold+.46,pan,g,.82,t=>{
     low+=.25*(rnd()-.5-low);
     const x=w*t-.73*(1-exp(-18*t))+.36*sin(30*t)*(1-exp(-2*t));
     return (1-exp(-13*t))*exp(-10*Math.max(0,t-hold))*(.84*sin(x)+.18*sin(2*x+.4)+.095*sin(3*x)+low*.23)*(.9+.065*sin(5*t))
   });
   if(kind==="pluck")return mix(at,hold+1.4,pan,g,.45,t=>{
     const x=w*t+(.12+.1*g)*sin(t*8);
     low+=.22*(rnd()-.5-low);
     const y=(low-prev);prev=low;
     return (1-exp(-390*t))*exp(-1.92*t-5*Math.max(0,t-hold))*(sin(x)+.36*sin(2.0006*x+.45)*exp(-1.3*t)+.23*sin(3.0018*x)*exp(-2*t)+.12*sin(4.005*x)*exp(-3*t)+.061*sin(6.012*x)*exp(-4*t)+.044*sin(7.03*x)*exp(-5*t)+y*exp(-42*t)*1.15)
   });
   return mix(at,hold+1.5,pan,g,.53,t=>{
     const x=w*t+.024*sin(5*t+ph);
     const strike=kind==="bell"?1.75:.77;
     const a=(1-exp(-175*t))*exp(-(kind==="bell"?1.68:1.03)*t-5.4*Math.max(0,t-hold));
     return a*(.84*sin(x+strike*exp(-6*t)*sin(2.004*x))+.17*sin(x*.9987+.4)+.07*exp(-1.2*t)*sin(x*2)+.10*sin(x*4.997)*exp(-4.3*t))*(.98+.055*cos(29*t))
   });
 }
 function drum(at,kind,g,pan=0){
   let l=0,p=0,y=0;
   if(kind==='kick')return mix(at,.43,0,g,.018,t=>(1-exp(-800*t))*exp(-10*t)*(sin(307*t+9.9*(1-exp(-36*t)))+.17*exp(-30*t)*sin(685*t)));
   if(kind==='skin')return mix(at,.49,pan,g,.22,t=>(1-exp(-550*t))*exp(-11*t)*(sin(662*t+2*(1-exp(-65*t)))+.39*sin(1030*t)+.19*sin(1475*t)+.25*exp(-40*t)*(rnd()-.5)));
   const clap=kind==='brush',wood=kind==='rim';
   mix(at,clap?.34:.18,pan,g,clap?.36:.15,t=>{
     const v=rnd()*2-1;
     l+=.32*(v-l);p+=.058*(v-p);y+=.8*(v-y);
     if(wood)return (.64*sin(1875*t)+.51*sin(2740*t)+.45*sin(4912*t)+.5*l)*exp(-53*t)*(1-exp(-1200*t));
     if(clap)return ((l-p)*1.75*(1+.37*sin(t*240))+.26*sin(1100*t)*exp(-20*t))*(1-exp(-230*t))*exp(-16*t);
     return ((v-y)+.12*(y-l))*(1-exp(-380*t))*exp(-(kind==='air'?20:48)*t)
   });
 }
 function chord(at,notes,len,g,kind="felt",spread=.022){
    notes.forEach((n,i)=>key(at+i*spread+rnd()*.009,n,len-i*spread,g*(.79+.20*rnd()),(i%2?1:-1)*(.08+(.39*rnd())),kind));
 }
 function melody(events,type,level,pan=0){
    for(const [at,n,len,g=1] of events)key(at,n,len,level*g,pan+.085*(rnd()-.5),type);
 }
 function finish(){
   for (const [n,feed,scale] of [[.75,.23,.19],[1.25,.13,.09]]){
     let d=Math.round(n*beat*sr),a=0,b=0;
     for(let i=d;i<N;i++){
       a+=.24*(sendL[i-d]-a);b+=.24*(sendR[i-d]-b);
       sendL[i]+=b*feed*space;sendR[i]+=a*feed*space;L[i]+=b*scale*space;R[i]+=a*scale*space;
     }
   }
   for(let k=0;k<8;k++){
      const d=Math.round(sr*([.0341,.0413,.05175,.05732,.0619,.06778,.07131,.08095][k])*(.85+space*.22));
      const buf=new Float32Array(d);let u=0;const gain=pow(.001,d/(sr*(.82+space*1.9)));
      for(let i=0,j=0;i<N;i++,j=(j+1)%d){
        const echo=buf[j];u+=.45*(echo-u);
        buf[j]=u*gain+(k%2?sendR[i]:sendL[i])*.84;
        L[i]+=echo*(k%2?.043:.120)*space;
        R[i]+=echo*(k%2?.12:.043)*space;
      }
   }
   const out=new Float32Array(N*2);
   for(let ch=0;ch<2;ch++){
     const s=ch?R:L;let low=0,filt=0;
     for(let i=0;i<N;i++){
        let a=s[i];low+=.0033*(a-low);filt+=.68*(a-low-filt);
        const vol=Math.min(1,i/(sr*.038),(N-i)/(sr*1.99));
        out[2*i+ch]=.9*Math.tanh(filt*1.37)*vol;
     }
   }
   // Fold the release and room tails into the start, exactly on the bar boundary.
   const loop=Math.round(bars*4*beat*sr)*2;
   for(let i=loop;i<out.length;i++)out[i-loop]+=out[i];
   const path=dir+name+".mp3";
   const args=["-hide_banner","-loglevel","error","-y","-f","f32le","-ar",String(sr),"-ac","2","-i","pipe:0","-af","volume=-2dB","-ar","44100","-c:a","libmp3lame","-b:a","192k","-metadata","artist=Studio Imam","-metadata","title="+name,path];
   const proc=spawnSync("ffmpeg.exe",args,{input:Buffer.from(out.buffer,0,loop*4),windowsHide:true});
   if(proc.status!==0)throw Error(proc.stderr?.toString()||String(proc.error));
   console.log(name,bpm,(loop/2/sr).toFixed(2));
 }
 return {drum,key,chord,melody,finish}
}

{
 const {drum,key,chord,melody,finish}=studio('jendela-sore',78,24,.61);
 const changes=[
  [36,[52,55,59,62,67]],[33,[48,55,59,64,67]],[38,[53,57,60,64,69]],[31,[53,57,59,62,67]],
  [36,[52,55,59,62,67]],[40,[50,55,59,62,67]],[41,[52,55,57,60,64]],[31,[53,57,59,62,67]],[36,[52,55,59,62,67]]
 ];
 for(let pass=0;pass<3;pass++)changes.slice(0,8).forEach(([bass,notes],i)=>{
  const b=32*pass+4*i;
  chord(b+.031,notes,pass===1?2.78:1.97,.112);
  key(b,bass,pass===1?2.75:1.5,.245,0,"bass");
  if(pass===1 && i<4){
    key(b+.5,notes[4]+12,1.2,.046,.43,'pluck');
    key(b+1.59,notes[2]+12,.74,.064,-.33,'felt');
    drum(b,'kick',.28);
    drum(b+3.03,"brush",.126,-.15);
    return;
  }
  chord(b+2.595,notes.slice(1),.95,.063);
  key(b+1.62,bass+12,.34,.083,0,"bass");
  key(b+2.07,bass+7,.82,.143,0,"bass");key(b+3.53,changes[i+1][0]+(i%2?-1:2),.36,.117,0,'bass');
  drum(b,'kick',.46);drum(b+2.58,'kick',.30);
  if(i%2===0)drum(b+1.78,"kick",.185);
  for(let t of [1.038,3.033]){drum(b+t,'brush',.193,-.12);drum(b+t+.008,'rim',.082,.11)}
  for(let j=0;j<8;j++)drum(b+j*.5+(j%2?.072:.007)+rnd()*.014,j===5?'air':'hat',j%2?.101:.131,.33);
  if(i%2===1)drum(b+3.77,'brush',.075,-.23);
  key(b+1.59,notes[1]+12,.55,.050,.56,'pluck');key(b+2.09,notes[0]+12,.6,.04,.45,'pluck');
 });
 const hook=[[.57,76,.7],[1.57,74,.38],[2,71,.8],[3.04,67,.46],[3.59,69,.4],[4.05,72,1.44],[6,71,.43],[6.56,69,.86],[8,65,.74],[9.05,69,.33],[9.56,72,.57],[10.58,76,1.15],[12.06,74,1.34],[14.6,71,.54],[15.55,67,.3],[16.05,76,.89],[17.55,74,.3],[18.01,71,.6],[18.77,74,.43],[19.55,79,.39],[20.04,76,1.2],[21.57,71,.64],[22.56,67,1.11],[24.05,69,1.17],[25.6,72,.62],[26.8,76,.93],[28,74,1.26],[29.6,71,.6],[30.6,69,.43],[31.06,67,.57]];
 melody(hook,'felt',.162,-.15);
 melody([[32.07,72,2.38],[35.57,71,.52],[36.16,69,1.65],[39.0,64,.71],[40.19,65,2.36],[43.57,69,.38],[44.1,71,.64],[45.03,74,1.81],[48,72,1.52],[50.52,76,.78],[51.54,74,.42],[52.05,71,1.83],[54.52,79,.49],[55.57,76,.27],[56.09,72,1.32],[58.51,69,.8],[60,67,1.8],[62.5,71,.65],[63.5,74,.33]],'felt',.145,-.15);
 melody(hook.map(([t,n,d])=>[64+t,n,d]),'felt',.154,-.13);
 melody([[64.05,72,.96],[67,71,.7],[70.05,64,.9],[73.08,69,.87],[77.52,67,.53],[79.04,71,.67],[82.61,67,.92],[86.6,64,.93],[89,69,.5],[91.08,72,.75],[94.1,67,.68]],'pluck',.058,.42);
 finish();
}
