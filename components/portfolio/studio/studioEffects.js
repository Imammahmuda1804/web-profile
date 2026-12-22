import * as THREE from "three";
import { visualStyles } from "@/lib/studioStyles.mjs";

// Key, sky, edge and practical lights in linear space. Retain the daylight
// control as an independent exposure/weather source.
export const palettes={
  comic:[0xff6392,0x86d5ff,0x6c90ff,0xff9d52],
  city:[0x47eaff,0xa498fa,0xff369d,0xf532a0],
  quiet:[0xffe6a4,0xf3fff5,0xf5edb4,0xffc071],
  lumiere:[0xffcd7c,0x8fa3cd,0xffb655,0xff9929],
  match:[0x618bff,0xb8caff,0xff204c,0xff454c],
};

export const styleShader=`
  float paperNoise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
  if (edition==1) {
    float lightness=dot(outgoingLight,vec3(.27,.65,.08));
    float shade=1.-smoothstep(.05,.38,lightness);
    vec2 printGrid=mat2(.87,.5,-.5,.87)*gl_FragCoord.xy*.225;
    float dots=1.-smoothstep(.17,.36,length(fract(printGrid)-.5));
    outgoingLight*=1.-.44*dots*shade;
    outgoingLight=mix(vec3(.011,.009,.047),outgoingLight,smoothstep(.04,.22,abs(normal.z)));
  } else if (edition==2) {
    float neon=exp(-2.7*abs(studioPos.x+2.8));
    outgoingLight+=vec3(.014,.38,.53)*neon*(.3+.7*diffuseColor.rgb);
    outgoingLight+=vec3(.28,.012,.13)*smoothstep(.65,1.,1.-abs(normal.z));
    #ifdef STUDIO_KEYS
      outgoingLight+=.21*(.5+.5*cos(vec3(0.,2.,4.)+studioPos.x*5.+clockTime*1.3));
    #endif
  } else if (edition==3) {
    outgoingLight=mix(outgoingLight,sqrt(max(vec3(0.),outgoingLight)),.115);
    // Dappled sun from the leaves in front of the left window.
    vec2 leaf=studioPos.yz+vec2(.53,-.4)*(studioPos.x+3.);
    float sway=.17*sin(clockTime*.71);
    float branches=sin(leaf.x*11.+sway)*cos(leaf.y*6.2+leaf.x*3.)+.52*sin(leaf.y*13.-sway);
    float dapples=smoothstep(-.4,.69,branches)*(1.-smoothstep(-2.6,.9,studioPos.x));
    outgoingLight=mix(outgoingLight*vec3(.87,.98,.92),outgoingLight*vec3(1.13,1.07,.92)+vec3(.13,.087,.024),dapples);
    outgoingLight*=1.+paperNoise*.074;
  } else if (edition==4) {
    float brush=sin(studioPos.x*180.+studioPos.z*27.+sin(studioPos.y*62.)+paperNoise*2.);
    outgoingLight*=vec3(1.,.92,.90)*(1.+brush*.061+paperNoise*.087);
    outgoingLight+=vec3(.011,.009,.027)+vec3(.32,.158,.025)*pow(max(0.,1.-abs(normal.z)),3.);
  } else if (edition==5) {
    vec2 spot=studioPos.xy+vec2(.4*studioPos.z,.3*studioPos.z);
    float beam=abs(abs(spot.x)-.46*spot.y-.32);
    outgoingLight+=mix(vec3(.025,.077,.37),vec3(.32,.018,.05),step(0.,spot.x))*(1.-smoothstep(.0,.67,beam));
  }
  if (pulse>0.) {
    float wave=abs(distance(studioPos,vec3(2.677,2.78,-.87))-pulse*8.);
    outgoingLight+=vec3(.9,.57,.18)*(1.-smoothstep(.0,.37,wave))*(1.-pulse);
  }
`;

function placard(parent,w,h,x,y,z,pixels=512){
  const panel=document.createElement("canvas");
  panel.width=pixels;panel.height=Math.round(pixels*h/w);
  const ctx=panel.getContext("2d");
  const map=new THREE.CanvasTexture(panel);
  map.colorSpace=THREE.SRGBColorSpace;
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  surface.position.set(x,y,z);
  parent.add(surface);
  return {surface,ctx,map,dispose(){surface.removeFromParent();surface.geometry.dispose();surface.material.dispose();map.dispose();}};
}

function paperLabels(parts){
  const book=placard(parts.AfterHours,.211,.257,-1.437,3.218,-1.903);
  book.surface.rotation.y=-.064;
  const b=book.ctx;
  b.fillStyle="#ffdf91";b.font="bold italic 160px Georgia, serif";
  b.fillText("After",36,195,416);b.fillText("Hours",36,334,416);
  b.fillRect(38,386,426,5);
  b.font="bold 42px monospace";b.fillText("S T U D I O  I M A M",37,551,418);
  const ticket=placard(parts.CampTicket,.275,.157,.899,2.619,-2.043);
  ticket.surface.rotation.z=.124;
  const c=ticket.ctx;
  c.fillStyle="#891634";c.font="bold 40px monospace";c.fillText("B A R C E L O N A",12,64);
  c.fillStyle="#152144";c.font="900 81px sans-serif";c.fillText("CAMP NOU",10,165,482);
  c.fillRect(14,197,475,4);c.font="bold 38px monospace";c.fillText("GOL NORD     Nº 10",14,258);
  return [ticket,book];
}

// One point batch per effect. The steam rises from the cup and the petals
// pass through the open side of the room. Neither participates in hit tests.
function particles(parent,steam){
  const count=steam?14:37;
  const geometry=new THREE.BufferGeometry();
  const positions=new THREE.BufferAttribute(new Float32Array(count*3),3);
  geometry.setAttribute("position",positions);
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{size:{value:1}},
    vertexShader:`uniform float size;varying float phase;
      void main(){phase=float(gl_VertexID)*7.14+position.y*5.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=size*(.78+.2*sin(phase));}`,
    fragmentShader:`varying float phase;
      void main(){vec2 p=gl_PointCoord*2.-1.;
        ${steam?"gl_FragColor=vec4(1.,.94,.85,.115*(1.-smoothstep(0.,1.,length(p))));":
          "p=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*p;p.y*=1.8;gl_FragColor=vec4(.73,.039,.084,.92*(1.-smoothstep(.6,.98,length(p))));"}
        #include <colorspace_fragment>
      }`,
  });
  const cloud=new THREE.Points(geometry,material);
  cloud.frustumCulled=false;
  parent.add(cloud);
  return {
    draw(t,enabled,scale){
      cloud.visible=enabled;
      if(!enabled)return;
      material.uniforms.size.value=Math.min(70,Math.max(2,scale*(steam?.095:.074)));
      for(let i=0;i<count;i++){
        const age=(t*(steam?.42:.092)+i*.618)%1;
        if(steam)positions.setXYZ(i,-2.605+.021*Math.cos(9*age+t+i),1.787+.32*age,-.523+.024*Math.sin(3*i+age*4));
        else positions.setXYZ(i,2.65*Math.cos(17*i)+.225*Math.sin(t+6*age),4.4-4.35*age,1.92*Math.sin(i*9)+.15*Math.cos(t*.74+i));
      }
      positions.needsUpdate=true;
    },
    dispose(){cloud.removeFromParent();geometry.dispose();material.dispose();},
  };
}

function screensaver(ctx,styleId,seconds){
  const match=styleId==="match";
  ctx.fillStyle=match?"#123d3e":"#161c28";ctx.fillRect(0,0,768,432);
  if(match){
    ctx.strokeStyle="#95d9aa";ctx.lineWidth=3;ctx.strokeRect(32,24,704,384);
    ctx.beginPath();ctx.arc(384,216,72,0,Math.PI*2);ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(383,24,2,384);
    for(let i=0;i<22;i++){
      ctx.fillStyle=i<11?"#5294ff":"#ff425e";
      ctx.beginPath();ctx.arc(90+(i%2)*328+(i%7)*34+Math.cos(seconds+i)*24,80+(i%5)*70,12,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle="white";ctx.beginPath();ctx.arc(384+110*Math.sin(seconds*.6),216+59*Math.cos(seconds),9,0,Math.PI*2);ctx.fill();
  }else{
    const colors=visualStyles[styleId].swatch;
    ctx.fillStyle=colors[1];ctx.beginPath();ctx.arc(384+Math.sin(seconds*.3)*225,206,137,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=colors[0];ctx.font="bold 122px monospace";ctx.textAlign="center";
    ctx.fillText(new Date().toTimeString().slice(0,5),384,244);
  }
}

export function studioEffects(parts,scene,canvas,uniforms){
  const labels=paperLabels(parts);
  const watch=placard(parts.Watch,.084,.035,2.7,2.788,-.909,256);
  watch.surface.rotation.set(-Math.PI/2,-.627,0,"YXZ");
  const display=placard(parts.Monitor,1.726,.97,-.568,2.483,-.981,768);
  const steam=particles(parts.Coffee,true),petals=particles(scene,false);
  const ball=new THREE.Vector3(1.167,.34,1.017);
  let pulseAt=-Infinity,kickAt=-Infinity,lastActivity=performance.now(),lastTick=-1;
  function wake(){lastActivity=performance.now();}
  return {
    wake,
    update(state,prior){
      if(!prior || state.id!==prior.id || state.inspect!==prior.inspect || state.documentOpen!==prior.documentOpen)wake();
      if(state.kick && state.kick!==prior?.kick)kickAt=performance.now();
      if(state.styleId===prior?.styleId)return;
      if(prior && !state.instant && parts.Watch.visible)pulseAt=performance.now();
      const index=Object.keys(visualStyles).indexOf(state.styleId);
      uniforms.edition.value=index;
      const ctx=watch.ctx;
      ctx.fillStyle="#4a1513";ctx.fillRect(0,0,256,110);
      ctx.fillStyle="#ffdc85";ctx.font="bold 85px monospace";ctx.fillText("0"+(index+1),12,82);
      ctx.fillStyle=visualStyles[state.styleId].swatch[0];ctx.fillRect(145,22,94,57);
      watch.map.needsUpdate=true;
    },
    draw(state,now,idle,viewHeight,lighten){
      const time=now/1000;
      if(state.instant){pulseAt=-Infinity;kickAt=-Infinity;}
      const progress=(now-pulseAt)/1420;
      uniforms.pulse.value=progress<1?Math.max(.001,progress):0;
      uniforms.clockTime.value=idle?time:0;
      watch.surface.visible=state.inspect==="Watch";
      const age=Math.max(0,(now-kickAt)/1000);
      const roll=age<1.75?.22*Math.sin(age/1.75*Math.PI)**2:0;
      parts.Football.rotation.x=roll/.298;
      parts.Football.position.copy(ball).applyEuler(parts.Football.rotation).negate().add(ball);
      parts.Football.position.z+=roll;
      uniforms.ballContact.value.set(parts.Football.visible?ball.x:20,ball.z+roll);
      const scale=canvas.height/viewHeight;
      const moving=!state.instant && !state.documentOpen && !lighten;
      steam.draw(time,moving && (idle || state.inspect==="Coffee"),scale);
      petals.draw(state.instant?3:time,!lighten && (idle || state.instant && state.id==="home" && !state.inspect) && state.styleId==="lumiere",scale);
      display.surface.visible=idle && state.id==="home" && now-lastActivity>15000 && !state.effect;
      const tick=Math.floor(time*3);
      if(display.surface.visible && lastTick!==tick){
        screensaver(display.ctx,state.styleId,time);
        display.map.needsUpdate=true;
        lastTick=tick;
      }
      return age<1.75 || progress<1;
    },
    dispose(){for(const item of [...labels,watch,display,steam,petals])item.dispose();},
  };
}
