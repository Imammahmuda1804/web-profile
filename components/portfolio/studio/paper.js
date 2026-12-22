import * as THREE from "three";

function print(parent,w,h,x,y,z,front=false){
  const sheet=document.createElement("canvas");
  sheet.width=768;
  sheet.height=Math.round(768*h/w);
  const ctx=sheet.getContext("2d");
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide}));
  if(!front)mesh.rotation.x=-Math.PI/2;
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return {ctx,mesh,map,h:sheet.height};
}

function lines(ctx,words,x,y,width,size,count=3){
  ctx.font="bold "+size+"px Georgia,serif";
  const rows=[];
  for(const word of words.split(/\s+/)){
    if(!rows.length || ctx.measureText(rows.at(-1)+" "+word).width>width)rows.push(word);
    else rows[rows.length-1]+=" "+word;
  }
  rows.slice(0,count).forEach((line,i)=>ctx.fillText(line+(i===count-1 && rows.length>count?"…":""),x,y+i*size*1.1,width));
}

export function paperObjects(parts,request,signal){
  const spine=print(parts.Thesis,.418,.053,.19,3.106,-1.738,true);
  const left=print(parts.ThesisCover,.548,.372,.19,3.138,-1.957);
  left.mesh.rotation.z=Math.PI;
  left.mesh.scale.y=-1;
  const page=print(parts.Thesis,.536,.364,.202,3.14,-1.96);
  const leaf=print(parts.Thesis,.536,.364,.202,3.141,-1.96);
  const paper=print(parts.Bugle,.888,.694,2.429,2.503,-.858);
  // Keep the print's original colours and receive the real silhouettes of
  // the props on top, including while the newspaper slides out from under them.
  const shade=new THREE.Mesh(paper.mesh.geometry,new THREE.ShadowMaterial({
    color:0x37253a,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  }));
  shade.receiveShadow=true;
  paper.mesh.add(shade);
  const {ctx}=spine;
  ctx.fillStyle="#183558";ctx.fillRect(0,0,768,spine.h);
  ctx.textAlign="center";ctx.fillStyle="#f1c665";ctx.font="bold 68px Georgia";ctx.fillText("TUGAS AKHIR",384,73);
  const pivot=new THREE.Vector3(-.105,3.149,-1.957);
  const values={open:0,lift:0,turn:0};
  let previous="",news="",revision=0;
  function write(state){
    const {item,index,en}=state;
    const key=JSON.stringify([item.title,item.meta,item.text,index,en]);
    if(key===previous || state.id!=="education")return;
    const {ctx:c}=page;
    if(previous && values.open>.9 && !state.instant){
      leaf.ctx.drawImage(c.canvas,0,0);
      leaf.map.needsUpdate=true;
      values.turn=1;
    }
    previous=key;
    c.fillStyle="#fff3d9";c.fillRect(0,0,768,page.h);
    c.fillStyle="#a03c1e";c.font="bold 26px monospace";
    c.fillText((en?"CHAPTER ":"BAB ")+String(index+1).padStart(2,"0"),52,68);
    c.fillRect(52,97,652,4);
    c.fillStyle="#132742";
    lines(c,item.title,52,181,665,60);
    c.font="bold 32px Georgia";c.fillText(item.meta||"",52,388,665);
    c.fillStyle="#b68336";c.fillRect(52,430,115,6);
    const back=left.ctx;
    back.fillStyle="#fff0d2";back.fillRect(0,0,768,left.h);
    back.fillStyle="#85582f";back.fillRect(68,80,56,7);
    back.fillStyle="#263851";lines(back,item.text||item.title,68,157,630,37,7);
    for(const sheet of [page,left])sheet.map.needsUpdate=true;
  }
  function newspaper(state){
    const {stories,en}=state;
    const story=stories[0]?.card;
    const key=JSON.stringify([en,story?.title,story?.image,stories.map(s=>s.card.title)]);
    if(key===news)return;
    news=key;
    const token=++revision;
    const c=paper.ctx;
    c.fillStyle="#f6ebcc";c.fillRect(0,0,768,paper.h);
    c.fillStyle="#211e1b";c.fillRect(20,21,728,6);c.fillRect(20,463,728,5);
    c.fillStyle="#a52123";c.font="900 94px Georgia,serif";c.textAlign="center";
    c.fillText("DAILY BUGLE",384,558,712);
    c.fillStyle="#1d2932";c.fillRect(21,573,726,5);
    c.textAlign="left";
    lines(c,story?.title || state.profile.name,26,100,714,58,2);
    c.font="bold 20px monospace";c.fillText(stories[0]?.label||"STUDIO IMAM",26,202,320);
    for(let i=0;i<12;i++)c.fillRect(26,225+i*18,i%4===3?206:281,6);
    c.fillStyle="#bcab89";c.fillRect(339,193,398,239);
    c.fillStyle="#183558";c.font="bold 58px Georgia";c.fillText("IM",489,332);
    const src=story?.image;
    if(src){
      const image=new Image();
      image.crossOrigin="anonymous";
      image.onload=()=>{
        if(token!==revision || signal.aborted)return;
        const scale=Math.max(398/image.width,239/image.height);
        const w=398/scale,h=239/scale;
        c.drawImage(image,(image.width-w)/2,(image.height-h)/2,w,h,339,193,398,239);
        paper.map.needsUpdate=true;request();
      };
      image.src=src;
    }
    paper.map.needsUpdate=true;
  }
  return {
    update(state){write(state);newspaper(state);},
    draw(state,move,seconds){
      const active=state.id==="education";
      move(values,"lift",active?1:0);
      move(values,"open",active && values.lift>.64?1:0);
      move(values,"turn",0);
      const slide=.635*values.lift;
      parts.Thesis.position.z=slide;
      parts.Diploma.position.set(.097*values.lift,.03*values.lift,slide);
      const lid=parts.ThesisCover;
      lid.rotation.z=values.open*3.107;
      lid.position.copy(pivot).applyEuler(lid.rotation).negate().add(pivot);
      lid.position.z+=slide;
      const cap=parts.Cap;
      cap.position.set(-.08*values.lift,values.lift*.265,slide-.17*values.lift);
      parts.Tassel.position.copy(cap.position);
      if(active && !state.instant && !state.documentOpen)parts.Tassel.position.x+=.003*Math.sin(seconds*2.68);
      page.mesh.visible=left.mesh.visible=values.open>.02;
      leaf.mesh.visible=values.turn>.005 && page.mesh.visible;
      const angle=(1-Math.sqrt(values.turn))*Math.PI;
      leaf.mesh.rotation.set(-Math.PI/2,-angle,0,"ZXY");
      leaf.mesh.position.set(-.066+.268*Math.cos(angle),3.143+.268*Math.sin(angle),-1.96);
      const read=state.inspect==="Bugle";
      const sheet=parts.Bugle.position;
      // Clear the fabric hem before raising the paper. Reverse the order on return.
      const raised=!state.instant && sheet.y>.004;
      const onPrinter=!parts.Bugle.visible || (read ? state.instant || sheet.z>.765 : raised);
      for(const key of ["Mask","Watch"])move(parts[key].position,"y",onPrinter?-.0565:0);
      const retracting=!state.instant && parts.Bugle.visible && (raised || parts.Mask.position.y<-.003);
      move(sheet,"z",(read || retracting)?.865:0);
      move(sheet,"y",read && sheet.z>.765?.164:0);
    },
    dispose(){
      revision++;
      shade.material.dispose();
      for(const {mesh,map} of [spine,left,page,leaf,paper]){
        map.dispose();mesh.material.dispose();mesh.geometry.dispose();
      }
    },
  };
}
