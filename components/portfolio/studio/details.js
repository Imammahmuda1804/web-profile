import * as THREE from "three";

import { experienceBoard } from "./experienceBoard";
import { cinema } from "./cinema";

// These planes share the moving parent's pivot, including the laptop hinge.
export function dressStudio(scene,parts, request, signal, editorFont) {
  const planes = [];
  let disposed = false;
  let scanFrame=0;
  // Wipe only the monitor texture. Keep the camera and the surrounding room still.
  function revealScreen(ctx,texture,frames){
    const {width:w,height:h}=ctx.canvas;
    const start=performance.now();
    frames.getContext("2d").drawImage(ctx.canvas,0,h);
    function draw(now){
      const t=Math.min(1,(now-start)/340);
      const y=Math.round(h*(1-(1-t)**2));
      ctx.drawImage(frames,0,-h);
      if(y<h){
        ctx.drawImage(frames,0,y,w,h-y,0,y,w,h-y);
        ctx.fillStyle="#94e8d991";
        ctx.fillRect(0,y,w,3);
        scanFrame=requestAnimationFrame(draw);
      }else scanFrame=0;
      texture.needsUpdate=true;
      request();
    }
    draw(start);
  }
  function panel(parent, width, height, x, y, z, horizontal = false,angle=0) {
    const surface = document.createElement("canvas");
    surface.width = width<.4?256:width<.65?512:768;
    surface.height = Math.round(surface.width*height/width);
    const ctx = surface.getContext("2d");
    const texture = new THREE.CanvasTexture(surface);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:texture}));
    if(horizontal) mesh.rotation.x=-Math.PI/2;
    mesh.rotation.z=angle;
    mesh.position.set(x,y,z);
    parent.add(mesh);
    planes.push(mesh);
    let previous;
    return (title,subtitle="",src="",dark=false,tint="",sample=null,switching=false) => {
      mesh.visible=!!title;
      if(!title) return;
      const key=JSON.stringify([title,subtitle,src,dark,tint,sample]);
      const monitor=parent===parts.Monitor;
      if(key===previous && !(monitor && scanFrame && latest.instant)) return;
      if(monitor)cancelAnimationFrame(scanFrame);
      previous=key;
      const w=surface.width,h=surface.height;
      let frames;
      if(switching){
        frames=document.createElement("canvas");
        frames.width=w;frames.height=h*2;
        frames.getContext("2d").drawImage(surface,0,0);
      }
      ctx.fillStyle=tint || (dark?"#142429":"#fff2d7");
      ctx.fillRect(0,0,w,h);
      if(parent===parts.Tablet && title==="PLAYER 01"){
        // A tiny original skyline on the tablet, drawn on a 48-pixel grid.
        ctx.save();
        ctx.scale(w/48,h/36);
        ctx.fillStyle="#ffaf51";ctx.fillRect(32,6,7,7);
        for(let x=0;x<48;x+=4){
          const y=16+Math.round(5*Math.sin(x*2));
          ctx.fillStyle="#426678";ctx.fillRect(x,y,4,36-y);
          ctx.fillStyle="#ffce87";ctx.fillRect(x+1,y+2,1,2);
        }
        ctx.fillStyle="#f87342";ctx.fillRect(0,30,48,6);
        ctx.fillStyle="#fff1d2";ctx.fillRect(18,21,6,6);ctx.fillRect(18,28,2,2);ctx.fillRect(22,28,2,2);
        ctx.fillStyle="#15282e";ctx.fillRect(20,23,1,1);ctx.fillRect(23,23,1,1);
        ctx.restore();ctx.fillStyle="#fff1d2";ctx.font="500 58px "+editorFont;ctx.textAlign="left";
        ctx.fillText(title,35,76);texture.needsUpdate=true;return;
      }
      const screen=parent===parts.Monitor || parent===parts.Lid;
      if(screen && subtitle) {
        ctx.textAlign="left";
        ctx.fillStyle="#24373c";
        ctx.fillRect(0,0,w,48);
        ["#f87c48","#eaba69","#8bb590"].forEach((color,i)=>{
          ctx.fillStyle=color;
          ctx.beginPath();
          ctx.arc(30+i*27,24,8,0,Math.PI*2);
          ctx.fill();
        });
        ctx.fillStyle="#aac7c3";
        ctx.font="500 24px "+editorFont;
        ctx.fillText(sample?.file || (parent===parts.Monitor?"index.html": "README.md"),140,32,w-176);
        if(sample){
          ctx.font="500 45px "+editorFont;
          ctx.fillStyle="#ffb179";
          if(sample.code || sample.rows)ctx.fillText(sample.heading,50,128,w-100);
          else {
            const lines=[""];
            for(const word of sample.heading.split(/\s+/)){
              if(lines.at(-1) && ctx.measureText(lines.at(-1)+word).width>w-104)lines.push("");
              lines[lines.length-1]+=word+" ";
            }
            lines.slice(0,6).forEach((line,i)=>ctx.fillText(line,50,(h+70)/2+(i-(Math.min(6,lines.length)-1)/2)*54,w-100));
          }
          ctx.font="500 35px "+editorFont;
          sample.code?.forEach((line,i)=>{
            ctx.fillStyle=i?"#b6e8d5":"#fff7dd";
            ctx.fillText(line,50,211+i*68,w-100);
          });
          sample.rows?.forEach(([name,value],i)=>{
            ctx.fillStyle="#b6e8d5";
            ctx.fillText(name,50,211+i*68,292);
            ctx.fillStyle="#fff7dd";
            ctx.fillText(value,380,211+i*68,w-416);
          });
        }else{
        ctx.fillStyle="#f99058";
        ctx.font="500 43px "+editorFont;
        ctx.fillText(parent===parts.Monitor?"</>":"git",52,h*.37);
        ctx.fillStyle="#fffbef";
        ctx.font="500 56px "+editorFont;
        ctx.fillText(title,52,h*.58,w-110);
        ctx.fillStyle="#b6d8d2";
        ctx.font="500 30px "+editorFont;
        if(parent===parts.Monitor && ctx.measureText(subtitle).width>w-115 && subtitle.includes(" ")) {
          const words=subtitle.split(" ");
          const split=Math.ceil(words.length/2);
          ctx.fillText(words.slice(0,split).join(" "),52,h*.73,w-115);
          ctx.fillText(words.slice(split).join(" "),52,h*.83,w-115);
        } else ctx.fillText(subtitle,52,h*.73,w-115);
        }
        const sheen=ctx.createLinearGradient(0,0,w,h*.42);
        sheen.addColorStop(0,"#ffffff03");
        sheen.addColorStop(.36,"#ffffff03");
        sheen.addColorStop(.37,"#b0d6fd0d");
        sheen.addColorStop(.58,"#ffffff09");
        sheen.addColorStop(.59,"#ffffff1a");
        sheen.addColorStop(1,"#ffffff04");
        ctx.fillStyle=sheen;
        ctx.fillRect(0,0,w,h);
        if(frames)revealScreen(ctx,texture,frames);
        texture.needsUpdate=true;
        return;
      }
      ctx.textAlign="center";
      ctx.fillStyle=dark?"#fff7df":"#442d23";
      ctx.font=screen?"500 134px "+editorFont:"bold "+Math.min(135,h*.55)+"px sans-serif";

      if(parent.userData.boardSlot != null) {
        const fontSize=src?h*.09:h*.59;
        ctx.font="600 "+fontSize+"px sans-serif";
        const fit=Math.min(1,w*.94/ctx.measureText(title).width);
        ctx.font="600 "+fontSize*Math.max(.73,fit)+"px sans-serif";
        let label=title;
        if(fit<.73) {
          label=title.slice(0,42);
          while(label && ctx.measureText(label+"…").width>w*.94) label=label.slice(0,-1);
          label=label.trimEnd()+"…";
        }
        ctx.textBaseline="middle";
        ctx.fillText(label,w/2,h/2);
      }else if(parent.isGroup){
        // A title card is also the error state while a remote slide is unavailable.
        ctx.fillStyle="#ff934f";ctx.fillRect(w*.45,h*.16,w*.10,5);
        ctx.fillStyle="#fff3db";ctx.font="bold 56px sans-serif";
        const lines=[];
        for(const word of title.split(/\s+/)){
          if(!lines.length || ctx.measureText(lines.at(-1)+" "+word).width>w*.87)lines.push(word);
          else lines[lines.length-1]+=" "+word;
        }
        const count=Math.min(3,lines.length);
        lines.slice(0,3).forEach((line,i)=>ctx.fillText(line+(i===2 && lines.length>3?"…":""),w/2,h*.49+(i-(count-1)/2)*64,w*.89));
      }else ctx.fillText(title,w/2,h*(subtitle ? .54 : .74),w*.92);
      ctx.shadowBlur=0;
      if(subtitle) {
        ctx.fillStyle=dark?"#ff9953":"#ad3f1a";
        ctx.font=parent.isGroup?"500 27px "+editorFont:"bold 45px sans-serif";
        ctx.fillText(subtitle,w/2,h*(parent.isGroup?.83:.73),w*.86);
      }
      texture.needsUpdate=true;
      if(!src) return;
      const img=new Image();
      img.crossOrigin="anonymous";
      img.onload=()=>{
        if(disposed || signal.aborted || key!==previous) return;
        const scale=(parent.userData.boardSlot!=null?Math.max:Math.min)(w/img.width,h/img.height);
        ctx.fillStyle=dark?"#172124":"#fff9e9";
        ctx.fillRect(0,0,w,h);
        ctx.drawImage(img,(w-img.width*scale)/2,(h-img.height*scale)/2,img.width*scale,img.height*scale);
        texture.needsUpdate=true;
        request();
      };
      img.src=src;
    };
  }
  const display=panel(parts.Monitor,1.726,.97,-.568,2.483,-.986);
  const memories=experienceBoard(parts,panel);
  const laptop=panel(parts.Lid,.952,.549,-1.966,1.98,-.805);
  const tablet=panel(parts.Tablet,.68,.513,-2.152,.902,.833,true);
  const badge=panel(parts.Pass,.15,.195,.89,1.648,-.31,true);
  const cvLabel=panel(parts.Paper,.69,.155,2.445,2.139,-.126,true);
  const phone=panel(parts.Receiver,.17,.145,.603,2.092,-.446);
  const certificate=panel(parts.Certificate,.482,.643,2.842,2.974,-1.893);
  const drawers=[0,1,2].map(i=>panel(parts["Drawer"+i],.506,.098,2.462,1.677-i*.529,.054));
  const files=[0,1,2].map(i=>panel(parts["Folder"+i],.884,.36,2.462,1.58-i*.529,-.456));
  const projector=cinema(scene,panel);
  const modules=Array.from({length:5},(_,i)=>panel(parts["Module"+i],.52,.1,-1.99,1.152-i*.244,-.226));
  const badges=Array.from({length:5},(_,i)=>panel(parts["Module"+i],.036,.094,-1.69,1.152-i*.244,-.225));
  const cover=panel(parts.Record,.136,.136,1.007,2.146,-.841);
  panel(parts.Player,.288,.071,.804,1.708,-.687)("◀◀    ▶▶","","",true);
  panel(parts.Clock,.764,.074,2.545,3.615,-1.912)("PADANG    /    WIB","","",false,"#d4c7ac");
  panel(parts.Photo,.196,.042,-.374,3.947,-1.828)("ELECTRO 35","","",false,"#d4c7ac");
  let typing, previous,latest,saver,ticking=false;
  const padangTime=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:"Asia/Jakarta"});
  function rest(){
    if(document.hidden)return;
    ticking=true;
    display(padangTime.format(new Date()),"Padang  /  WIB","",true,"#11212a");
    request();
    saver=setTimeout(rest,60020-Date.now()%60000);
  }
  function activity(){
    clearTimeout(saver);
    if(!latest)return;
    if(ticking){
      ticking=false;
      display(latest.profile.name,latest.field,"",true,"",latest.screen);
      request();
    }
    if(latest.id==="home" && !latest.inspect && !latest.instant && !latest.documentOpen && latest.quality!=="low")
      saver=setTimeout(rest,35000);
  }
  for(const event of ["pointerdown","keydown","visibilitychange","wheel"])document.addEventListener(event,activity,{passive:true,signal});

  function monitor(state) {
    const {id,profile,instant,intro,documentOpen}=state;
    const switching=latest && latest.id===id && latest.screen!==state.screen && !instant &&
      !state.inspect && !documentOpen && state.quality!=="low";
    latest=state;
    const key=JSON.stringify([state.effect,id,profile.name,state.field,instant,intro,documentOpen,state.screen,state.inspect,state.quality]);
    if(previous===key) return;
    previous=key;
    clearTimeout(typing);
    ticking=false;
    activity();
    if(state.effect==="greeting"){
      const greeting=state.en?"Hello!":"Halo!";
      let n=instant?greeting.length:0;
      function typeGreeting(){
        display(greeting.slice(0,++n),profile.name,"",true);
        request();
        if(n<greeting.length){latest.play("keys");typing=setTimeout(typeGreeting,110);}
      }
      typeGreeting();return;
    }
    const active=id==="monitor" || id==="home";
    display(active?profile.name:"</>",active?state.field:"","",true,"",active?state.screen:null,active && switching);
    if(id!=="home" || instant || intro || documentOpen || state.screen || state.inspect || state.quality==="low") return;
    const code="<h1>"+profile.name+"</h1>";
    let count=0;
    function type(){
      if(document.hidden) {typing=setTimeout(type,1000);return;}
      count++;
      display(profile.name,code.slice(0,count)+(count<code.length?"▏":""),"",true);
      if(count%3===1) latest.play("keys");
      request();
      if(count<code.length) typing=setTimeout(type,135);
      else typing=setTimeout(()=>{display(profile.name,state.field,"",true);request();},1200);
    }
    typing=setTimeout(type,1800);
  }
  return {
    phoneHint(active){phone(active?"@  in":"", "", "", true);},
    surface:projector.surface,draw:projector.draw,mounts:memories.mounts,
    update(state) {
      projector.update(state);
      cover(state.song?.cover?"IM":"","",state.song?.cover);
      modules.forEach((draw,i)=>{
        const skill=state.modules[i];
        draw(skill?.title || "—","","",true);
        badges[i](" ","","",true,skill?.color || (skill?"#ef773f":"#323a3e"));
      });
      const {id,item,profile,files:projects,drawer,cert,gallery,board}=state;
      monitor(state);
      cvLabel(id==="cv" && item.url?"CV  /  "+item.title:"");
      memories.update(board);
      badge("IM","",profile.photo);
      certificate("Sertifikat","",cert?.image);
      laptop(id==="laptop"?item.title:"",item.project?.links.repo?.split("/").slice(-2).join("/") || "GitHub", "",true);
      if(state.effect==="game") tablet("PLAYER 01","","",true);
      else tablet(gallery?.title || "IM","",gallery?.image);
      drawers.forEach((draw,i)=>{
        const p=projects[i];
        draw(p?.title || "·");
        if (i===drawer && id==="portofolio") files[i](p?.title || "",p?.meta,p?.image);
      });
    },
    dispose() {
      disposed=true;
      projector.dispose();
      memories.dispose();
      clearTimeout(typing);
      clearTimeout(saver);
      cancelAnimationFrame(scanFrame);
      for(const mesh of planes) {
        mesh.material.map.dispose();
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
    },
  };
}
