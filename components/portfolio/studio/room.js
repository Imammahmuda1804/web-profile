import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { studioEffects, palettes, styleShader } from "./studioEffects";
import { inspectionFocus } from "./inspectionFocus";
import { dressFootballProps, matchPigment, trophyLight } from "./matchMaterials";
import { paperObjects } from "./paper";
import { collection } from "@/lib/studioCollection.mjs";
import { dressCollection } from "./collection";
import { dressStudio } from "./details";
import { finishSurfaces, windowWeather } from "./surfaces";
import { createCameraTravel } from "./cameraTravel.mjs";

// Three coordinates are Blender X, Z, -Y. Each shot shares the same physical room.
import shots from "./shots.json";

const targets = {
  Cabinet:"portofolio", Monitor:"monitor", Tray:"models", Projector:"models", Optics:"models",
  Arm:"music",Keyboard:"greeting",
  Gamepad:"game",
  Server:"skills", Player:"music", Record:"music", Pass:"about",
  Memory:"experience", Printer:"cv", Paper:"cv", Phone:"connect", Receiver:"connect",
  Lamp:"lamp", Audio:"audio", Laptop:"laptop", Lid:"laptop",
  Gadang:"about", Ticket:"ticket", Calendar:"education", Dial:"dial",
  Curtain:"atmosphere", Hills:"atmosphere", Clouds:"atmosphere", Grove:"atmosphere",
  Certificate:"certifications", Certificates:"certifications", Tablet:"tablet",
  Chair:"home", Lumbar:"home", Desk:"home", Room:"home",
};
const {clamp, lerp, degToRad} = THREE.MathUtils;
const lights={
  morning:[0xfff7e6,0xdef3ff,1.84,2.52,1.27,.34],
  golden:[0xffe4bc,0xfff7ea,1.62,2.38,1.27,.82],
  rain:[0xc3d8fc,0xd3e5fa,1.30,1.24,.94,2.8],
  midnight:[0x97b6ff,0xacc6ff,.82,1.22,.61,4.2],
};

async function loadModel(response,canvas){
  const total=Number(response.headers.get("content-length"));
  const meter=canvas.parentElement;
  const report=n=>meter?.style.setProperty("--load",String(n));
  report(10);
  if(!response.body || !total || response.headers.get("content-encoding")){
    const data=await response.arrayBuffer();
    report(80);
    return data;
  }
  const reader=response.body.getReader();
  const buffers=[];
  let size=0;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    buffers.push(value);
    size+=value.byteLength;
    report(10+Math.floor(70*Math.min(size/total,1)));
  }
  return new Blob(buffers).arrayBuffer();
}

export async function createRoom(canvas, onSelect, onLost, signal) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const response = await fetch("/studio/studio.glb?v=26", { signal, cache:"no-cache" });
  if (!response.ok) throw Error("Studio unavailable");
  const editorFont=getComputedStyle(canvas).getPropertyValue("--font-editor").trim() || "monospace";
  const [{ scene,parser }]=await Promise.all([
    loader.parseAsync(await loadModel(response,canvas),""),
    document.fonts.load("500 24px "+editorFont).catch(()=>null),
  ]);
  signal.throwIfAborted();
  canvas.parentElement?.style.setProperty("--load","90");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const small=matchMedia("(pointer:coarse)").matches;
  const economical=navigator.connection?.saveData || navigator.deviceMemory<=4 || navigator.hardwareConcurrency<=4;
  const pixelRatio=Math.min(devicePixelRatio,economical?1:small?1.3:1.5);
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,60);
  const parts = {};
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .76 });
  scene.traverse(obj => {
    if (!obj.isMesh) return;
    obj.material.dispose();
    obj.material = material;
    obj.castShadow = obj.receiveShadow = true;
    parts[obj.name] = obj;
  });
  const levels=await Promise.all(Object.values(parts).filter(o=>o.userData.farIndices!=null).map(async obj=>({
    obj,near:obj.geometry.index,far:await parser.getDependency("accessor",obj.userData.farIndices),
  })));
  const sky = new THREE.HemisphereLight(0xfff7ea, 0xffdfc3, 1.5);
  const sun = new THREE.DirectionalLight(0xffebcc, 2.3);
  sun.position.set(-2,8,5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:6,bottom:-5,near:.1,far:20});
  sun.shadow.normalBias=.008;
  sun.shadow.radius=1.6;
  sun.shadow.bias=-.00045;
  const rim = new THREE.DirectionalLight(0xfff1eb, 1.23);
  rim.position.set(5,4,1);
  const desk = new THREE.PointLight(0xffb355,1,4);
  desk.position.set(-1.61,2.72,-.79);
  const screenLight=new THREE.PointLight(0x78caff,0,1.9);
  screenLight.position.set(-.58,2.25,-.65);
  const tubeLight=new THREE.PointLight(0xff6922,0,1.25);
  tubeLight.position.set(2.545,3.83,-1.82);
  // A small warm pool on the actual board, drawer or certificate. Coordinates
  // are in the same room space as the surfaces, independent of the camera.
  const evidenceLight=new THREE.PointLight(0xffdc9c,0,1.68,1.5);
  const evidencePositions={
    experience:[1.58,3.10,-1.39],portofolio:[2.36,1.94,.82],certifications:[2.71,3.34,-1.19],
  };
  scene.add(sky,sun,rim,desk,screenLight,tubeLight,evidenceLight);
  const disposeFootball=dressFootballProps(parts,material,request);
  const disposeSurfaces=finishSurfaces(parts,material);
  const glass=windowWeather(scene);
  // Project soft strips of window light through the blinds in world space.
  const uniforms={wind:{value:0},clothLag:{value:0},ballContact:{value:new THREE.Vector2()},edition:{value:0},pulse:{value:0},clockTime:{value:0}};
  const sunPatch={value:0},webFocus={value:0};
  for(const finish of new Set(Object.values(parts).map(o=>o.material))){
    finish.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms);
      shader.uniforms.studioSun=sunPatch;
      shader.uniforms.webFocus=webFocus;
      shader.vertexShader="varying vec3 studioPos;\n"+shader.vertexShader.replace("#include <worldpos_vertex>",
        "#include <worldpos_vertex>\n studioPos=(modelMatrix*vec4(transformed,1.0)).xyz;");
      if(finish===parts.Jersey.material){
        shader.vertexShader="uniform float wind,clothLag;\n"+shader.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
          float hem=1.-smoothstep(1.02,1.85,position.y);
          float loose=hem*hem;
          transformed.x+=clothLag*loose;
          transformed.z+=loose*(wind*sin(position.x*8.7+position.y*1.6)+abs(clothLag)*.27);`);
      }
      shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n"+matchPigment);
      shader.fragmentShader="varying vec3 studioPos; uniform float studioSun,webFocus,pulse,clockTime; uniform int edition; uniform vec2 ballContact;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
        float depth=studioPos.x+3.;
        vec2 hit=studioPos.yz+vec2(.86,-.32)*depth;
        float windowMask=smoothstep(1.42,1.6,hit.x)*(1.-smoothstep(3.66,3.86,hit.x))
          *smoothstep(-.99,-.74,hit.y)*(1.-smoothstep(1.56,1.79,hit.y));
        float slats=mix(1.,smoothstep(-.98,.55,cos(hit.x*28.)),smoothstep(2.6,2.77,hit.x));
        outgoingLight+=diffuseColor.rgb*vec3(1.,.66,.33)*studioSun*windowMask*slats*smoothstep(.06,.4,depth);
        if(studioPos.y<.056) {
          float d=distance(studioPos.xz,ballContact);
          outgoingLight*=1.-.62*exp(-84.*d*d)-.16*exp(-18.*d*d);
        }
        #ifdef STUDIO_CLOTH
          // Staggered perforations on the silver lenses and a finer fabric weave.
          bool lens=diffuseColor.b>.32;
          vec2 cell=mat2(.965,.262,-.262,.965)*studioPos.xz*(lens?295.:365.);
          vec2 pixel=fwidth(cell);
          float fade=1.-smoothstep(.32,.8,max(pixel.x,pixel.y));
          cell.x+=mod(floor(cell.y),2.)*.5;
          float dotMask=1.-smoothstep(.18,.34,length(fract(cell)-.5));
          float pigment=diffuseColor.r>.15 || lens?1.:0.;
          outgoingLight*=1.-pigment*fade*dotMask*(lens?.8:.26);
        #endif
        ${trophyLight}
        ${styleShader}
        outgoingLight=mix(outgoingLight,vec3(.017,.033,.089)+outgoingLight*vec3(.016,.026,.091),webFocus);
        #include <opaque_fragment>`);
    };
  }
  const tint=new THREE.Color();
  const pivots={Arm:[1.348,2.42,-.802],Chair:[.194,1,1.274],Lumbar:[.194,1,1.274],Curtain:[-2.77,3.98,.38],Scarf:[-2.77,3.98,1.67],Dial:[1.357,1.711,-.69],Leaves:[.52,3.82,-2],Grove:[-3.02,1.55,.39]};
  const pivot=new THREE.Vector3();
  function rotate(name,axis,radians) {
    const obj=parts[name];
    obj.rotation[axis]=radians;
    pivot.fromArray(pivots[name]);
    obj.position.copy(pivot).applyEuler(obj.rotation).negate().add(pivot);
  }

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const focus = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const marker = new THREE.Vector3();
  const boardEdge = new THREE.Vector3();
  const travel=createCameraTravel();

  const hinge = new THREE.Vector3(-1.966,1.666,-.858);
  let hover="";
  let capture;
  // Read the canvas immediately after the next render without keeping a GPU buffer alive.
  canvas.addEventListener("studio-capture",event=>{capture=event.detail;request();},{signal});
  let state, frame=0, prior=0, disposed=false;
  const spindle=new THREE.Vector3(1.007,2.146,-.882);
  let resolution=pixelRatio;
  let printAt=-5000,swivel=-5000,introAt=0,spin=0,idleTimer=0,slowFrames=0;
  let moving=false;
  const papers=paperObjects(parts,request,signal);
  const objects=dressCollection(scene,parts,request);
  const chairOffset={x:0},scarfSlide={z:0};
  const cameraOffset={distance:16};
  const details = dressStudio(scene,parts,request,signal,editorFont);
  const pickable = [...Object.values(parts), ...details.mounts];

  const effects=studioEffects(parts,scene,canvas,uniforms);
  const lens=inspectionFocus();
  let orbit=null,dragged=false;
  const rotation={yaw:0,pitch:0};

  function compose() {
    const { id, stop, left }=state;
    const [x,y,z,height,yaw,pitch]=shots[id];
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(state.inspect){
      const [x,y,z,height,width,yaw,pitch]=collection[state.inspect][2];
      return [state.shelf[state.inspect]??x,y,z,Math.max(height*(h<550?2.45:1.68),width*h/w*1.26),yaw,pitch,.5,h<550?.43:.455];
    }
    const portrait=w/h<=1.03;
    const overview=id==="home";
    const size=overview ? height*h/(portrait?(h<=600?Math.min(w*.98,h*.45):Math.min(w*1.06,h*.51)):Math.min(w*.72,h*1.045)) :
      height*100/stop.zoom*(portrait?Math.max(1.88,h/w*1.18):Math.max(1,h/w*1.48));
    // Keep the left room wall clear of the role picker on landscape tablets.
    const overviewX=portrait?.5:h<=480?.65:clamp(.335+.4536*h/w,.61,.65);
    const cx=overview?overviewX:portrait?.5:left?.68:.32;
    const cy=overview?(portrait?(h<=600?.58:.57):.5):portrait?.30:.48;
    const low=id==="portofolio"?state.drawer:0;
    return [x,y-.09*low,z,size,yaw+degToRad(stop.angle)+low*.135,clamp(pitch+degToRad(stop.pitch)+low*.045,.025,1.48),state.cinematic?.5:cx,state.cinematic?.5:cy];
  }
  function request() {
    clearTimeout(idleTimer);
    if (state && !frame && !disposed && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    const dt=Math.min((now-prior)/1000,.11);
    prior=now;
    const {id, instant, drawer, index, settings, mood}=state;
    const seconds=now/1000;
    const intro=state.intro?clamp((now-introAt)/2600,0,1):1;
    const idle=!state.inspect && !instant && !state.documentOpen && ["home","laptop","music","monitor","experience","education"].includes(id);
    const {pose,elapsed,t}=travel.sample(now,settings.duration);
    if(t<1 && moving && dt>.044) slowFrames++;
    moving=t<1;
    // Only trim resolution on sustained slow moves. Keep still views sharp.
    const lighten=state.quality==="low" || (state.quality!=="high" && moving && slowFrames>=3);
    const ratio=lighten?Math.min(pixelRatio,.78):state.quality==="high"?Math.min(devicePixelRatio,2):pixelRatio;
    if(resolution!==ratio) {resolution=ratio;renderer.setPixelRatio(ratio);}
    renderer.shadowMap.autoUpdate=!lighten || !moving;
    const weight=instant?1:1-Math.exp(-dt*11);
    let changed=t<1 || intro<1;
    function move(obj,key,value) {
      if (Math.abs(obj[key]-value)<.0006 || instant) obj[key]=value;
      else {obj[key]=lerp(obj[key],value,weight);changed=true;}
    }
    // Include the opening zoom in the visible pose when the first scroll interrupts it.
    // A shallow crane movement opens space halfway through a camera move.
    const arc=Math.sin(Math.PI*t);
    const printView=id==="cv" || id==="about";
    const wall=id==="experience" || id==="certifications";
    pose[3]*=1+(wall?.066:printView?.13:.095)*arc;
    pose[5]=Math.min(1.5,pose[5]+(wall?.021:printView?.081:.044)*arc);
    pose[4]+=arc*(id==="portofolio"?.047:id==="monitor"?-.034:0);
    pose[3]*=1-.26*(1-intro)**3;
    const [x,y,z,viewHeight,azimuth,elevation,cx,cy]=pose;
    const width=viewHeight*canvas.clientWidth/(canvas.clientHeight||1);
    const yaw=azimuth+rotation.yaw,pitch=clamp(elevation+rotation.pitch,.016,1.54);
    Object.assign(camera,{left:-cx*width,right:(1-cx)*width,top:cy*viewHeight,bottom:-(1-cy)*viewHeight});
    camera.updateProjectionMatrix();
    focus.set(x,y,z);
    direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    // Step between the shelf and the lamp when reading the print. For an
    // orthographic lens, moving along its axis preserves framing and scale.
    const close={CityPrint:.265,Launcher:.54,GoldenBall:.6,AfterHours:.475,CampTicket:.46,Coffee:.54,Crest:.41}[state.inspect];
    move(cameraOffset,"distance",close && t>.53?close:16);
    camera.position.copy(focus).addScaledVector(direction,cameraOffset.distance);
    camera.lookAt(focus);
    uniforms.wind.value=idle && !lighten && id==="home"?.004*Math.sin(seconds*1.46)+.0015*Math.sin(seconds*2.1):0;
    const breeze=idle?Math.sin(seconds*1.3)+.45*Math.sin(seconds*2.1):0;
    rotate("Leaves","z",breeze*.045);
    rotate("Grove","x",breeze*.033);
    parts.Clouds.position.z=idle?(state.styleId==="quiet"?.38:.25)*Math.sin(seconds*.19):0;
    const wind=state.styleId==="quiet"?1:.24;
    rotate("Curtain","z",breeze*.014*wind);
    // Lift the hanging end off the blinds while keeping the fold on the rail.
    move(parts.Scarf.rotation,"z",state.inspect==="Scarf"?.18:0);
    rotate("Scarf","x",breeze*.018*wind);
    move(scarfSlide,"z",state.inspect==="Scarf"?-.186:0);
    parts.Scarf.position.z+=scarfSlide.z;
    move(parts.GoldenBall.position,"z",state.inspect==="GoldenBall"?.044:0);
    glass.draw(state,seconds,idle,lighten);
    move(webFocus,"value",state.inspect==="Earth42" && t>.5?1:0);
    objects.draw(seconds,idle,(mood==="golden" || ["quiet","lumiere"].includes(state.styleId)) && !lighten,state,move,webFocus.value,hover);
    papers.draw(state,move,seconds);
    const age=(now-swivel)/1000;
    const angle=!instant && age<1.25?.18*Math.sin(age*5)*Math.exp(-age*3):0;
    rotate("Chair","y",angle);
    rotate("Lumbar","y",angle);
    move(chairOffset,"x",["Sneakers","Football"].includes(state.inspect)?-1.6:0);
    parts.Chair.position.x+=chairOffset.x;
    parts.Lumbar.position.x+=chairOffset.x;
    parts.Jersey.position.copy(parts.Chair.position);
    parts.Jersey.quaternion.copy(parts.Chair.quaternion);
    // The shoulder seam follows the chair. The free hem trails a swivel
    // briefly, then settles. Sample by elapsed time so slow frames stay stable.
    const behind=age-.135;
    const lagAngle=!instant && behind>0 && behind<1.25?.18*Math.sin(behind*5)*Math.exp(-behind*3):0;
    uniforms.clothLag.value=.55*(lagAngle-angle);
    if(angle || lagAngle) changed=true;
    move(parts.Dial.rotation,"z",2.2-state.volume*.044);
    rotate("Dial","z",parts.Dial.rotation.z);
    move(parts.Lid.rotation,"x",id==="laptop"?-.15:0);
    parts.Lid.position.copy(hinge).applyEuler(parts.Lid.rotation).negate().add(hinge);
    move(parts.Certificate.position,"z",id==="certifications"?.19:0);
    move(parts.Certificate.position,"y",id==="certifications"?.22:0);
    for(let i=0;i<3;i++) {
      const slide = parts["Drawer"+i].position;
      const file = parts["Folder"+i].position;
      const opened = id==="portofolio" && drawer===i;
      const bounce=opened && !instant?Math.sin(Math.PI*elapsed)*Math.max(0,elapsed-.3)*.15:0;
      const hint=id==="home" && !instant && !state.inspect && !state.documentOpen && hover==="Drawer"+i;
      move(slide,"z",opened ? .84+bounce : hint?.095:0);
      move(file,"y",opened && slide.z>.75 ? state.documentOpen?.52:.31 : 0);
      if(opened && state.documentOpen || file.z>.9) move(file,"z",opened && state.documentOpen?1.12:slide.z);
      else file.z=slide.z;
      if (!opened && file.y>.02) slide.z=file.z=.84;
    }
    for(let i=0;i<5;i++) move(parts["Module"+i].position,"z",id==="skills" && i===index%5 ? .26 : 0);
    for(const name of ["Tablet","Stand","Gamepad"])move(parts[name].position,"x",id==="skills"?-1.36:0);
    move(parts.Receiver.position,"y",id==="connect" ? .115 : 0);
    const phoneHint=id==="home" && hover==="Receiver" && !state.inspect && !state.documentOpen;
    details.phoneHint(phoneHint || id==="connect");
    const printing=id==="cv" && !instant && now-printAt<1240;
    if(printing){
      const p=clamp((now-printAt-120)/1120,0,1);
      parts.Paper.position.z=.36*p*p*(3-2*p)+.004*Math.sin(p*Math.PI*16);
      changed=true;
    }else move(parts.Paper.position,"z",id==="cv" ? state.documentOpen?.36:.29 : 0);
    parts.Paper.position.y=id==="cv" && !instant?.016*Math.sin(elapsed*19)*Math.sin(Math.PI*elapsed):0;
    move(parts.CityPrint.position,"y",state.inspect==="CityPrint"?-.204:0);
    move(parts.Launcher.position,"z",state.inspect==="Launcher"?.19:0);
    move(parts.Pass.position,"y",id==="about" ? .105 : 0);
    spin=instant?0:lerp(spin,state.sound?1:0,1-Math.exp(-dt*4.1));
    if(spin>.003 && !state.documentOpen && (id==="music" || id==="home" || id==="monitor" || id==="connect" || t<1)) {
      parts.Record.rotation.z-=dt*spin*2*Math.PI*33.333/60;
      parts.Record.position.copy(spindle).applyEuler(parts.Record.rotation).negate().add(spindle);
    }
    move(parts.Tray.position,"x",id==="portofolio" && drawer===2?-.93:0);
    parts.Crest.position.x=parts.Projector.position.x=parts.Optics.position.x=parts.Tray.position.x;
    for(const name of ["Manga","Manga1","Manga2","Manga3"]){
      parts[name].position.x=(state.shelf[name]??collection[name][2][0])-collection[name][2][0];
      move(parts[name].position,"z",state.inspect===name?.105:!instant && hover===name?.047:0);
    }
    move(parts.Arm.rotation,"z",state.sound?-.185:0);
    rotate("Arm","z",parts.Arm.rotation.z);
    details.draw(id,move);
    const activePhoto = id==="experience" && state.stop.source==="experience"
      ? state.board.findIndex(photo=>photo.index===index) : -1;
    details.mounts.forEach((mount,i)=>{
      if(mount.visible) move(mount.position,"z",i===activePhoto?-2.018:-2.117);
    });
    const twoRows = state.board.length>3 && state.inspect!=="CampTicket";
    move(parts.CampTicket.position,"y",twoRows?-.15:0);
    move(parts.CampTicket.position,"x",twoRows?.1:0);
    move(parts.Ticket.position,"y",twoRows?-.075:0);

    const [sunTint,skyTint,fill,key,edge,task]=lights[mood];
    const [sunColor,skyColor,rimColor,lampColor]=palettes[state.styleId]||[sunTint,skyTint,0xfff1eb,0xffb355];
    const intensity=settings.brightness/100*(.24+.76*Math.min(1,intro*2));
    move(sunPatch,"value",mood==="golden"?.38*intensity:mood==="morning"?.24*intensity:0);
    const spot=evidencePositions[state.evidence];
    const highlight=spot && !state.inspect && (id==="home" || id===state.evidence);
    if(highlight)evidenceLight.position.set(...spot);
    move(evidenceLight,"intensity",highlight?(id==="home"?1.35:.62)*intensity:0);
    move(sky,"intensity",fill*intensity);
    move(sun,"intensity",key*intensity);
    move(rim,"intensity",edge*intensity*(["city","match","lumiere"].includes(state.styleId)?3.1:1));
    move(desk,"intensity",(state.lamp?task*1.14:0)*intensity);
    move(screenLight,"intensity",state.styleId==="city"?1.5:mood==="midnight"?.55:0);
    move(tubeLight,"intensity",mood==="midnight"?.22:0);
    function tintLight(light,color){
      tint.setHex(color);
      for(const channel of ["r","g","b"])move(light.color,channel,tint[channel]);
    }
    tintLight(sun,sunColor);
    tintLight(sky,skyColor);
    tintLight(rim,rimColor);
    tintLight(desk,lampColor);
    parts.Monitor.children[0].material.color.setScalar(clamp((intro-.23)*6,.03,1)*(1-webFocus.value*.957));
    // Orthographic perceived distance is governed by framing, not camera Z.
    const far=viewHeight>4.7 || (lighten && moving);
    for(const level of levels){
      const next=far?level.far:level.near;
      if(level.obj.geometry.index!==next)level.obj.geometry.setIndex(next);
    }
    if(effects.draw(state,now,idle,viewHeight,lighten))changed=true;
    const useFocus=state.inspect && !lighten && (!small || state.quality==="high");
    lens.draw(renderer,scene,camera,cameraOffset.distance,useFocus?clamp((t-.7)/.3,0,1):0);
    if(capture){
      const complete=capture;
      capture=null;
      let src;
      try{
        const print=document.createElement("canvas");
        const scale=Math.min(1,1280/Math.max(canvas.width,canvas.height));
        print.width=Math.round(canvas.width*scale);
        print.height=Math.round(canvas.height*scale);
        const ctx=print.getContext("2d");
        ctx.fillStyle=getComputedStyle(canvas).getPropertyValue("--paper").trim();
        ctx.fillRect(0,0,print.width,print.height);
        ctx.drawImage(canvas,0,0,print.width,print.height);
        src=print.toDataURL("image/jpeg",.88);
      }catch{}
      complete(src);
    }
    // Keep the leader attached to the moving front panel.
    if((id==="monitor" || id==="portofolio" || id==="skills" || id==="experience" || id==="education" || id==="cv") && t>.44) {
      let edgeX;
      if(id==="skills")marker.set(-1.683,1.151-index%5*.244,-.223).applyMatrix4(parts["Module"+index%5].matrixWorld).project(camera);
      else if(id==="monitor"){
        const portrait=canvas.clientWidth/canvas.clientHeight<=1.03;
        marker.set(portrait?.14:state.left?-1.338:.19,portrait?2.105:2.914,-.986).project(camera);
      }
      else if(id==="education")marker.set(.143,3.294,-1.937).applyMatrix4(parts.Cap.matrixWorld).project(camera);
      else if(id==="cv")marker.set(2.44,2.063,-.153).applyMatrix4(parts.Paper.matrixWorld).project(camera);
      else if(id==="experience"){
        const mount=details.mounts[activePhoto];
        const portrait=canvas.clientWidth/canvas.clientHeight<=1.03;
        if(mount){
          // Trace the gap above this row. On phones exit below the last row.
          const below=portrait && (!twoRows || mount.position.y<3);
          marker.set(0,below?-.26:.26,.044).applyMatrix4(mount.matrixWorld);
          if(!below){
            const left=portrait?mount.position.x<1.57:state.left;
            boardEdge.set(left?.657:2.485,marker.y,marker.z).project(camera);
            edgeX=(boardEdge.x+1)*.5*canvas.clientWidth;
          }
        }else marker.set(portrait?1.57:state.left?.657:2.485,portrait?2.28:2.905,-2.14);
        marker.project(camera);
      }
      else marker.set(drawer===2?2.84:2.13,1.59-drawer*.529,.073).applyMatrix4(parts["Drawer"+drawer].matrixWorld).project(camera);
      canvas.dispatchEvent(new CustomEvent("studio-anchor",{detail:{
        edgeX,x:(marker.x+1)*.5*canvas.clientWidth,y:(1-marker.y)*.5*canvas.clientHeight,
      }}));
    }
    if(changed) request();
    else if(idle || (!instant && !state.documentOpen && state.inspect==="Coffee" && !lighten) || (!instant && !state.documentOpen && spin>.003 && id==="connect"))
      idleTimer=setTimeout(request,lighten || (economical && state.quality!=="high")?110:spin>.003 || state.weather==="rain"?42:70);
  }
  function pick(e) {
    const box=canvas.getBoundingClientRect();
    pointer.set((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2);
    ray.setFromCamera(pointer,camera);
    ray.near=camera.near;
    if(state.id==="models" && ray.intersectObject(details.surface,false).length) return ["models"];
    // Fill gaps between the legs and give small props a usable touch area.
    if(!state.inspect && (state.id==="home" || state.id==="monitor")){
      function near(part,x,y,z,radius){
        if(!part.visible)return false;
        marker.set(x,y,z).applyMatrix4(part.matrixWorld).project(camera);
        const pixels=radius*box.height/(camera.top-camera.bottom);
        return Math.hypot((marker.x-pointer.x)*box.width/2,(marker.y-pointer.y)*box.height/2)<=Math.max(small?17:10,pixels);
      }
      if(near(parts.Earth42,-.696,3.231,-1.677,.166))return ["Earth42",undefined,"Earth42"];
      if(small && state.id==="home"){
        if(state.labels.education && near(parts.Cap,.143,3.294,-1.937,.2))return ["education"];
        if(near(parts.Launcher,-1.238,1.696,-1.116,.16))return ["Launcher",undefined,"Launcher"];
      }
    }
    const hit=ray.intersectObjects(pickable,false).find(h=>h.object.visible && h.object.parent.visible);
    if (!hit) return;
    const name=hit.object.name;
    if(["Cap","Tassel","Thesis","ThesisCover","Diploma"].includes(name))return ["education"];
    if(name==="WebBeam")return ["Earth42",undefined,"Earth42"];
    const key=name==="Strap"?"Photo":name==="Tubes"?"Clock":name;
    if(Object.hasOwn(collection,key))return [key,undefined,key];
    if(state.inspect)return;
    if(hit.object.userData.boardSlot!=null)return ["memory",hit.object.userData.boardSlot];
    if(name==="Player" && hit.point.y<1.8 && hit.point.x<.99) return [hit.point.x<.805?"previous":"next"];
    if(name==="Room" && hit.point.x < -2.9 && hit.point.y>1.4 && hit.point.y<3.94 && hit.point.z>-.99 && hit.point.z<1.81) return ["atmosphere"];
    if(name==="Chair" || name==="Lumbar") return ["home",0,"chair"];
    if (/^(Drawer|Folder)/.test(name)) return ["portofolio",Number(name.at(-1))];
    if (name.startsWith("Module")) {
      const slot=Number(name.at(-1));
      return state.modules[slot]?["skills",slot]:null;
    }
    return targets[name] ? [targets[name]] : null;
  }

  let hoverFrame=0;
  function clearHint() {
    cancelAnimationFrame(hoverFrame);
    hover="";
    if(state?.hint.current) state.hint.current.textContent="";
  }
  const events = {
    pointerdown(e){
      effects.wake();
      dragged=false;
      if(!state?.inspect || !e.isPrimary || e.button!==0)return;
      orbit={pointer:e.pointerId,x:e.clientX,y:e.clientY,...rotation};
      canvas.setPointerCapture(e.pointerId);
      clearHint();
    },
    lostpointercapture(){orbit=null;if(state?.inspect)canvas.style.cursor="grab";},
    pointercancel(){orbit=null;},
    pointermove(e) {
      effects.wake();
      if(orbit && orbit.pointer===e.pointerId){
        const dx=e.clientX-orbit.x,dy=e.clientY-orbit.y;
        if(Math.hypot(dx,dy)<5 && !dragged)return;
        dragged=true;
        const scale=1.85/Math.min(canvas.clientWidth,canvas.clientHeight);
        rotation.yaw=clamp(orbit.yaw-dx*scale,-.74,.74);
        rotation.pitch=clamp(orbit.pitch+dy*scale,-.34,.51);
        canvas.style.cursor="grabbing";
        request();
        return;
      }
      if(!state || e.pointerType!=="mouse") return;
      cancelAnimationFrame(hoverFrame);
      hoverFrame=requestAnimationFrame(()=>{
        const action=pick(e);
        const key=action?.[0];
        const next=action?.[2] || (key==="portofolio" && action[1]!=null?"Drawer"+action[1]:key==="connect"?"Receiver":"");
        if(next!==hover){hover=next;request();}
        const label=key==="memory"?state.board[action[1]]?.caption:key && !(key==="home" && state.id==="home")?state.labels[key]:"";
        canvas.style.cursor=label || action?.[2]==="chair"?"pointer":state.inspect?"grab":"default";
        const hint=state.hint.current;
        if(!hint) return;
        hint.textContent=label && !state.inspect && (state.id==="home" || next || key==="memory")?label:"";
        hint.style.left=clamp(e.offsetX,100,canvas.clientWidth-100)+"px";
        hint.style.top=Math.max(60,e.offsetY-18)+"px";
      });
    },
    pointerleave(){clearHint();request();},
    click(e){
      if(!state || e.defaultPrevented || dragged) return;
      clearHint();
      const action=pick(e);
      if(action?.[2]==="chair") {swivel=performance.now();request();}
      if(action) onSelect(...action);
    },
    webglcontextlost(e){e.preventDefault();onLost();},
  };
  const size=new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w,h,false);
    if(state) {
      travel.resize(compose());
      request();
    }
  });
  size.observe(canvas);
  for (const [type,fn] of Object.entries(events)) canvas.addEventListener(type,fn,{signal});
  document.addEventListener("visibilitychange",request,{signal});
  return {
    update(value) {
      const previous=state;
      state=value;
      if(state.inspect!==previous?.inspect){
        if(previous?.inspect && !state.instant){
          const {pose}=travel.sample(performance.now(),previous.settings.duration);
          pose[4]+=rotation.yaw;
          pose[5]=clamp(pose[5]+rotation.pitch,.016,1.54);
        }
        rotation.yaw=rotation.pitch=0;
        orbit=null;
        canvas.style.cursor=state.inspect?"grab":"default";
      }
      if(state.printing && previous && state.printing!==previous.printing)printAt=performance.now();
      effects.update(state,previous);
      if(state.intro && !previous?.intro) introAt=performance.now();
      if(!previous || state.cinematic!==previous.cinematic || state.inspect!==previous.inspect || state.id!==previous.id || state.instant!==previous.instant ||
        state.left!==previous.left || state.stop.zoom!==previous.stop.zoom ||
        state.stop.angle!==previous.stop.angle || state.stop.pitch!==previous.stop.pitch ||
        (state.id==="portofolio" && state.drawer!==previous.drawer)) {
        clearHint();
        travel.move(compose(),performance.now(),state.instant);
        if(!moving) slowFrames=0;
      }
      papers.update(state);
      objects.update(state);
      details.update(state);
      request();
    },
    dispose() {
      disposed=true;
      clearHint();
      size.disconnect();
      clearTimeout(idleTimer);
      cancelAnimationFrame(frame);
      effects.dispose();lens.dispose();
      papers.dispose();
      objects.dispose();
      details.dispose();
      glass.dispose();
      disposeFootball();
      disposeSurfaces();
      Object.values(parts).forEach(o=>o.geometry.dispose());
      material.dispose();
      sun.shadow.dispose();
      renderer.resetState();
      renderer.dispose();
    },
  };
}
