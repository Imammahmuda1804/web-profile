import * as THREE from "three";
import { collection, printKeys } from "@/lib/studioCollection.mjs";

function face(parent,geometry,material,x,y,z){
  const mesh=new THREE.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

function printedArt(parts,request){
  const loader=new THREE.TextureLoader();
  const atlas=loader.load("/studio/prints18.webp",request);
  atlas.colorSpace=THREE.SRGBColorSpace;
  atlas.anisotropy=4;
  const prints=printKeys.map((key,i)=>{
    const sticker=key==="Decal",poster=key==="CityPrint";
    const geometry=sticker?new THREE.CircleGeometry(.0725,48):
      new THREE.PlaneGeometry(poster?.607:.386,poster?.875:.584);
    const uv=geometry.attributes.uv.clone();
    const material=new THREE.MeshStandardMaterial({map:atlas,roughness:sticker?.43:.83});
    const xyz=sticker?[-1.626,1.6622,-.308]:poster?[-2.464,2.791,-2.1665]:[-2.019+i*.413,3.828,-1.8126];
    const mesh=face(parts[key],geometry,material,...xyz);
    if(sticker)mesh.rotation.x=-Math.PI/2;
    function builtin(){
      const tile=uv.clone();
      for(let n=0;n<uv.count;n++){
        tile.setXY(n,(i%3+.5+(uv.getX(n)-.5)*.99)/3,
          (1-Math.floor(i/3)+.5+(uv.getY(n)-.5)*(sticker?.66:.99))/2);
      }
      geometry.setAttribute("uv",tile);
      material.map=atlas;
    }
    builtin();
    let source="",custom;
    return {
      update(art){
        const next=art[key]||"";
        if(next===source)return;
        source=next;
        custom?.dispose();
        custom=null;
        builtin();
        if(!source)return;
        custom=loader.load(next,texture=>{
          if(custom!==texture || material.userData.disposed)return;
          texture.colorSpace=THREE.SRGBColorSpace;
          texture.anisotropy=4;
          const aspect=texture.image.width/texture.image.height/(sticker?1:poster?.607/.875:.386/.584);
          texture.repeat.set(Math.min(1,1/aspect),Math.min(1,aspect));
          texture.offset.set((1-texture.repeat.x)/2,(1-texture.repeat.y)/2);
          material.map=texture;
          geometry.setAttribute("uv",uv);
          request();
        });
      },
      dispose(){
        material.userData.disposed=true;
        custom?.dispose();geometry.dispose();material.dispose();
      },
    };
  });
  return {update:art=>prints.forEach(o=>o.update(art)),dispose(){atlas.dispose();prints.forEach(o=>o.dispose());}};
}

// Eight cathodes share one texture. The animated readout only changes on demand.
function nixie(parts,request){
  const glass=new THREE.MeshPhysicalMaterial({color:0xffeadd,roughness:.15,metalness:.14,
    opacity:.19,transparent:true,depthWrite:false,clearcoat:.9});
  parts.Tubes.material=glass;
  parts.Tubes.castShadow=parts.Tubes.receiveShadow=false;
  const canvas=document.createElement("canvas");
  canvas.width=1280;canvas.height=224;
  const ctx=canvas.getContext("2d");
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  const mesh=face(parts.Clock,new THREE.PlaneGeometry(1.064,.186),
    new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),2.545,3.863,-2.018);
  const paths=[
    "M0 -70 C-54 -70 -54 70 0 70 C54 70 54 -70 0 -70",
    "M-29 -39 L0 -68 V70",
    "M-36 -38 C-30 -96 50 -70 31 -22 Q24 -6 -37 67 H38",
    "M-34 -65 H32 L-7 -8 C53 -18 54 84 -9 67 Q-26 65 -36 42",
    "M22 69 V-68 L-38 27 H40",
    "M34 -66 H-30 L-34 -4 C34 -54 61 59 4 68 Q-22 71 -37 43",
    "M23 -66 Q-45 -26 -35 37 C-25 88 38 74 35 28 Q33 -26 -32 1",
    "M-36 -65 H36 L-18 68",
    "M0 -5 C-82 -53 11 -100 28 -50 C46 -4 -57 -8 -32 49 C-16 84 36 69 36 32 Q36 10 0 -5",
    "M-23 66 Q45 26 35 -37 C25 -88 -38 -74 -35 -28 Q-33 26 32 -1",
  ].map(path=>new Path2D(path));
  let previous="",trigger,started=0,instant=false;
  const time=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
  function tick(){
    if(document.hidden || !parts.Clock.visible)return;
    const elapsed=performance.now()-started;
    const active=trigger && elapsed<5200;
    const roll=active && !instant && elapsed<1250;
    const text=roll?Array.from({length:8},(_,i)=>(Math.floor(elapsed/86)+i*3)%10).join(""):
      active?"1.048596":time.format(new Date());
    if(previous!==text){
      previous=text;
      ctx.clearRect(0,0,1280,224);
      [...text].forEach((d,i)=>{
        ctx.save();
        ctx.translate(80+i*160,112);
        const halo=ctx.createRadialGradient(0,0,8,0,0,68);
        halo.addColorStop(0,"#ff661c31");halo.addColorStop(1,"#ff661c00");
        ctx.save();ctx.scale(1,1.52);ctx.fillStyle=halo;ctx.fillRect(-68,-68,136,136);ctx.restore();
        ctx.strokeStyle="#ffa86f42";ctx.lineWidth=1;
        for(let k=-3;k<=3;k++){
          ctx.beginPath();ctx.moveTo(k*10-13,-102);ctx.lineTo(k*10+13,102);ctx.stroke();
        }
        ctx.lineCap=ctx.lineJoin="round";
        const wire=paths[Number(d)] || new Path2D(d===":"?"M0 -34v5M0 29v5":"M0 58v7");
        ctx.shadowColor="#ff4910";ctx.shadowBlur=24;ctx.strokeStyle="#ff611c";ctx.lineWidth=11;ctx.stroke(wire);
        ctx.shadowBlur=9;ctx.strokeStyle="#ffe09a";ctx.lineWidth=5;ctx.stroke(wire);
        ctx.restore();
      });
      texture.needsUpdate=true;request();
    }
    if(roll)timer=setTimeout(tick,88);
    else timer=setTimeout(tick,active?Math.max(10,5201-elapsed):1010-Date.now()%1000);
  }
  let timer;
  function refresh(){clearTimeout(timer);tick();}
  document.addEventListener("visibilitychange",refresh);
  return {
    update(state){
      if(trigger===state.divergence && instant===state.instant && timer)return;
      if(trigger!==state.divergence)started=performance.now();
      trigger=state.divergence;instant=state.instant;
      refresh();
    },
    dispose(){
      clearTimeout(timer);document.removeEventListener("visibilitychange",refresh);
      glass.dispose();mesh.geometry.dispose();mesh.material.dispose();texture.dispose();
    },
  };
}

// One transparent draw call for all ten lights, registered to the tips of
// the Blender mesh. The plane inherits its motion around the silk fixing.
function luminousTips(spider) {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext("2d");
  ctx.translate(256,256);
  ctx.scale(.512,.512);
  for(const sign of [-1,1]){
    for(const [x,y] of [[74,-308],[241,-120],[307,58],[66,343],[25,172]]){
      const glow=ctx.createRadialGradient(sign*x,y,0,sign*x,y,75);
      glow.addColorStop(0,"#54eeffac");
      glow.addColorStop(.22,"#29beff72");
      glow.addColorStop(.58,"#215bff40");
      glow.addColorStop(1,"#1530ea00");
      ctx.fillStyle=glow;
      ctx.fillRect(sign*x-75,y-75,150,150);
    }
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const glow=face(spider,new THREE.PlaneGeometry(.5022,.5022),
    new THREE.MeshBasicMaterial({map,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}),-.688,3.231,-1.636);
  glow.rotation.y=.19;
  return glow;
}

export function dressCollection(scene,parts,request){
  const clock=nixie(parts,request);
  let art;
  const spider=parts.Earth42;
  const glow=luminousTips(spider);
  const fixing=new THREE.Vector3(-.696,3.444,-1.677);
  const travel={out:0,drop:0,rise:0};
  const silk=parts.WebBeam;
  const normal=new THREE.Vector3(Math.sin(.19),0,Math.cos(.19));
  const pendant=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.14});
  spider.material=pendant;
  const light={value:1};
  // Only cyan chitin, fangs and lettering emit light. Keep the silk and dark
  // body lit by the room, even under the midnight preset.
  pendant.onBeforeCompile=shader=>{
    shader.uniforms.tipLight=light;
    shader.fragmentShader="uniform float tipLight;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
      float cyan=smoothstep(.37,.72,diffuseColor.g)*smoothstep(.42,.8,diffuseColor.b)*(1.-smoothstep(.45,.64,diffuseColor.r));
      float grazing=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
      outgoingLight+=cyan*diffuseColor.rgb*tipLight+grazing*vec3(.018,.045,.18);
      #include <opaque_fragment>`);
  };
  const swing={angle:0};
  const dust=new THREE.BufferGeometry();
  const positions=new Float32Array(42*3);
  for(let i=0;i<42;i++){
    positions.set([-2.2+Math.sin(i*27.91)*.64,2.54+Math.cos(i*7.3)*.97,.32+Math.sin(i*33)*1.1],i*3);
  }
  dust.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const motes=new THREE.Points(dust,new THREE.PointsMaterial({color:0xffedbb,transparent:true,opacity:.54,size:1.6,depthWrite:false}));
  scene.add(motes);
  const city=document.createElement("canvas");
  city.width=768;city.height=512;
  const ctx=city.getContext("2d");
  for(let i=0;i<23;i++){
    const top=210+Math.round(Math.sin(i*17.9)*77+Math.cos(i*9)*33);
    ctx.fillStyle=i%2?"#303d58":"#23344a";ctx.fillRect(34*i,top,35,512-top);
    for(let y=top+9;y<512;y+=15)for(let x=6;x<34;x+=10){
      if(Math.sin(i*y+x*4)<.36)continue;
      ctx.fillStyle=y%3?"#ffd396":"#92bbcf";ctx.fillRect(i*34+x,y,4,6);
    }
  }
  const windows=ctx.getImageData(0,0,city.width,city.height);
  let windowPhase=-1;
  const map=new THREE.CanvasTexture(city);map.colorSpace=THREE.SRGBColorSpace;
  const skyline=face(scene,new THREE.PlaneGeometry(2.8,2.1),new THREE.MeshBasicMaterial({map,transparent:true}),-3.034,2.52,.406);
  skyline.rotation.y=Math.PI/2;
  return {
    update(state){
      const {art:images,hiddenProps}=state.settings;
      for(const key of Object.keys(collection))parts[key].visible=!hiddenProps.includes(key);
      parts.WebBeam.visible=spider.visible;
      // When the last manga is hidden, rest the train on the rear books.
      const count=Object.keys(state.shelf).length;
      parts.Metro.position.set(count && count<4?-.2535:0,count?0:-.029,count?0:-.062);
      parts.Strap.visible=parts.Photo.visible;
      parts.Tubes.visible=parts.Clock.visible;
      skyline.visible=state.skyline;
      skyline.material.color.setHex(state.styleId==="city"?0x75dfff:state.styleId==="lumiere"?0xffb282:0xffffff);
      motes.material.color.setHex(state.styleId==="lumiere"?0xffc447:0xffedbb);
      if(state.styleId!==windowPhase?.style)windowPhase=null;
      // A direct case-study link or a closed shelf needs no cover atlas.
      if(!art && !state.documentOpen && printKeys.some(k=>parts[k].visible)){
        art=printedArt(parts,request);
      }
      art?.update(images);
      clock.update(state);
    },
    draw(seconds,idle,golden,state,move,focus,hover){
      const phase=idle?Math.floor(seconds/4):0;
      if(skyline.visible && windowPhase?.phase!==phase){
        windowPhase={phase,style:state.styleId};
        ctx.putImageData(windows,0,0);
        ctx.fillStyle="#25334a";
        for(let i=0;i<23;i++){
          const row=315+Math.floor(93*(1+Math.sin(i*7+phase)));
          ctx.fillRect(34*i+5,row,16,24);
        }
        if(state.styleId==="city"){
          for(let i=0;i<9;i++){
            ctx.fillStyle=i%2?"#ff00a2":"#40eaf9";
            ctx.fillRect(75*i+18,223+64*Math.cos(i),8,80+11*i);
            ctx.fillRect(75*i+18,223+64*Math.cos(i),33,4);
          }
        }
        map.needsUpdate=true;
      }
      skyline.material.opacity=1-.96*focus;
      glow.material.opacity=.28+focus*.72;
      glow.visible=focus>0 || state.id==="home";
      const inspecting=state.inspect==="Earth42";
      const free=spider.visible && !state.instant && !state.documentOpen;
      // Use the room's existing low-rate idle frames for continuous sway.
      if(free && idle && state.id==="home")swing.angle=.013*Math.sin(seconds*2.64);
      else move(swing,"angle",0);
      spider.quaternion.setFromAxisAngle(normal,swing.angle);
      spider.position.copy(fixing).applyQuaternion(spider.quaternion).negate().add(fixing);
      // Clear the monitor bezel before descending. When returning, lift first.
      move(travel,"out",inspecting || (!state.instant && travel.drop>.087)?1:0);
      move(travel,"drop",inspecting && travel.out>.68?1:0);
      spider.position.z+=travel.out*1.136;
      spider.position.y-=travel.drop*.434;
      move(travel,"rise",state.id==="education"?.064:state.id==="monitor"?.023:0);
      spider.position.y+=travel.rise;
      const dipPhase=seconds%29;
      if(free && idle && state.id==="home" && state.quality!=="low" && dipPhase>20 && dipPhase<27){
        // Stay within the gap above the bezel. Keep the silk pinned as the spider moves.
        const dip=Math.sin((dipPhase-20)*Math.PI/7)**2;
        spider.position.y-=.031*dip;
        spider.position.z+=.024*dip;
      }
      const dy=.132-spider.position.y;
      silk.rotation.x=-Math.atan2(spider.position.z,dy);
      silk.scale.y=Math.hypot(dy,spider.position.z)/.132;
      silk.position.copy(fixing).multiply(silk.scale).applyEuler(silk.rotation).negate().add(fixing);
      move(light,"value",inspecting && state.effect==="comic"?2.6:hover==="Earth42"?2:state.mood==="midnight"?1.28:.72);
      motes.visible=idle && golden;
      motes.position.y=Math.sin(seconds*.43)*.14;
      motes.position.z=Math.sin(seconds*.23)*.12;
    },
    dispose(){
      glow.material.map.dispose();glow.material.dispose();glow.geometry.dispose();
      pendant.dispose();art?.dispose();clock.dispose();
      for(const mesh of [motes,skyline]){mesh.geometry.dispose();mesh.material.dispose();}
      map.dispose();
    },
  };
}
