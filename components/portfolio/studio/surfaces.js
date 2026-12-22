import * as THREE from "three";

// The export uses vertex colours. Project fibres in object space so they move with the drawers.
export function finishSurfaces(parts,base) {
  const finishes=[];
  function grain(names,weave) {
    const size=128, bytes=new Uint8Array(size*size*4);
    for(let i=0;i<size*size;i++) {
      const x=i%size, y=Math.floor(i/size);
      const wave=Math.sin(y*.7854+1.6*Math.sin(x*Math.PI/64)+.8*Math.sin(y*Math.PI/32));
      const value=weave?246+5*Math.cos(x*Math.PI)+4*Math.cos(y*Math.PI):247+6*wave+2*Math.cos(y*3.14);
      bytes.set([value,value,value,255],i*4);
    }
    const texture=new THREE.DataTexture(bytes,size,size);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.generateMipmaps=true;
    texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.magFilter=THREE.LinearFilter;
    texture.anisotropy=4;
    texture.needsUpdate=true;
    const surface=base.clone();
    surface.map=texture;
    surface.roughness=weave?.97:.56;
    finishes.push(surface);
    for(const name of names) {
      const {geometry}=parts[name],attr=geometry.attributes.position;
      const uv=new Float32Array(attr.count*2);
      for(let i=0;i<attr.count;i++) {
        uv[2*i]=attr.getX(i)*(weave?1.6:.35);
        uv[2*i+1]=(attr.getY(i)+attr.getZ(i))*(weave?1.6:1.22);
      }
      geometry.setAttribute("uv",new THREE.BufferAttribute(uv,2));
      parts[name].material=surface;
    }
  }
  grain(["Desk","Cabinet","Drawer0","Drawer1","Drawer2","Tray"],false);
  grain(["Chair","Lumbar","Textiles","Sneakers","Strap","Curtain"],true);
  const paper=base.clone();
  paper.roughness=.94;
  for(const name of ["Paper","Folder0","Folder1","Folder2","Certificate"])parts[name].material=paper;
  finishes.push(paper);
  const keys=base.clone();
  keys.defines={...keys.defines,STUDIO_KEYS:1};
  parts.Keyboard.material=keys;
  finishes.push(keys);
  const alloy=base.clone();
  alloy.metalness=.23;
  alloy.roughness=.34;
  for(const name of ["Stand","Laptop","Lid","Dial","Server","Projector","Optics","Photo","Arm","Clock","SpiderBot","Watch"]) parts[name].material=alloy;
  finishes.push(alloy);
  const cloth=base.clone();
  cloth.defines={...cloth.defines,STUDIO_CLOTH:1};
  cloth.roughness=.83;
  parts.Mask.material=cloth;
  finishes.push(cloth);
  return ()=>finishes.forEach(m=>{m.map?.dispose();m.dispose();});
}

// Render only the glass. The frame, blinds, plants and curtain occlude it
// naturally. No screen overlay, per-frame canvas upload or extra render loop.
export function windowWeather(scene) {
  const uniforms={time:{value:0},rain:{value:0},wet:{value:false},night:{value:false},traffic:{value:false}};
  const material=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      varying vec2 pane;
      void main(){
        pane=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 pane;
      uniform float time,rain;
      uniform bool wet,night,traffic;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float streaks(vec2 uv){
        // Each column has its own fall speed. Drizzle has fewer, shorter trails.
        vec2 grid=vec2(uv.x+.082*uv.y,uv.y)*vec2(mix(16.,26.,rain),8.);
        float speed=.72+hash(vec2(floor(grid.x),.7))*.65;
        grid.y+=time*speed*mix(1.1,4.5,rain);
        float seed=hash(floor(grid));
        vec2 p=fract(grid)-vec2(.18+.64*seed,.5);
        float width=max(.045,.56*fwidth(grid.x));
        float line=1.-smoothstep(.0,width,abs(p.x));
        float tail=1.-smoothstep(.014,mix(.09,.28,rain),abs(p.y));
        return line*tail*step(.48,seed)*(.44+.45*rain);
      }
      vec3 damp(vec2 uv){
        vec2 grid=uv*vec2(16.,14.);
        float seed=hash(floor(grid));
        vec2 p=fract(grid)-vec2(.2+.6*seed,.25+.48*fract(29.*seed));
        // Residual beads stay attached to the pane and catch light at the rim.
        p.y*=.74;
        float d=length(p);
        float edge=max(.018,.35*fwidth(grid.y));
        float bead=(1.-smoothstep(.058,.105+edge,d))*step(.58,seed);
        float glint=.5+.5*cos(time*.61+seed*82.);
        vec3 light=vec3(.72,.9,1.)*bead*(.22+.5*glint)*(.75-.6*smoothstep(-.07,.07,p.y));
        float warp=.005*sin(uv.y*98.+sin(uv.y*19.));
        float cyan=exp(-18.*abs(uv.x+warp-.31));
        float pink=exp(-21.*abs(uv.x-warp-.72));
        vec3 reflected=night?vec3(.03,.78,1.)*cyan+vec3(1.,.045,.46)*pink:vec3(.94,.82,.56)*(cyan+pink)*.44;
        return light+reflected*(.12+.36*(1.-smoothstep(.1,.69,uv.y)));
      }
      vec3 passing(vec2 uv){
        // Two distant headlights, alternating directions with quiet gaps.
        float phase=mod(time,18.);
        bool tail=phase>9.;
        float x=mod(phase,9.)*.32-.26;
        vec2 p=uv-vec2(tail?1.-x:x,tail?.31:.255);
        vec3 tint=tail?vec3(1.,.085,.045):vec3(1.,.86,.61);
        float lamp=length(vec2(abs(p.x)-.032,p.y));
        float halo=exp(-length(p*vec2(9.,19.)));
        float gleam=exp(-abs(p.x)*23.-abs(p.y+.067)*11.);
        return tint*(1.05*(1.-smoothstep(.006,.023,lamp))+.31*halo+(wet?.22:.035)*gleam);
      }
      void main(){
        vec3 light=vec3(0.);
        if(rain>0.)light+=vec3(.66,.86,1.)*streaks(pane);
        if(wet)light+=damp(pane);
        if(traffic)light+=passing(pane);
        vec2 border=smoothstep(vec2(0.),vec2(.045),min(pane,1.-pane));
        gl_FragColor=vec4(light*border.x*border.y,1.);
        #include <colorspace_fragment>
      }`,
  });
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(2.62,2.32),material);
  pane.position.set(-2.975,2.66,.32);
  pane.rotation.y=Math.PI/2;
  pane.renderOrder=1;
  scene.add(pane);
  return {
    draw({weather,skyline},time,animate,lightweight){
      uniforms.rain.value=weather==="rain"?1:weather==="drizzle"?.28:0;
      uniforms.wet.value=weather==="after";
      uniforms.night.value=skyline;
      uniforms.traffic.value=skyline && animate && !lightweight;
      uniforms.time.value=animate?time:0;
      pane.visible=weather!=="clear" || uniforms.traffic.value;
    },
    dispose(){pane.removeFromParent();pane.geometry.dispose();material.dispose();},
  };
}
