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

export function windowRain(scene) {
  const geometry=new THREE.BufferGeometry();
  const strokes=new THREE.BufferAttribute(new Float32Array(82*6),3);
  geometry.setAttribute("position",strokes);
  const mist=new THREE.LineBasicMaterial({color:0xe8f5ff,transparent:true,opacity:.68,depthWrite:false});
  const drops=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xdbefff,size:.014,transparent:true,opacity:.45,depthWrite:false}));
  drops.frustumCulled=false;
  scene.add(drops);
  const rain=new THREE.LineSegments(geometry,mist);
  rain.frustumCulled=false;
  scene.add(rain);
  return {
    draw(visible,time){
      drops.visible=rain.visible=visible;
      if(!visible) return;
      for(let i=0;i<strokes.count/2;i++) {
        const y=3.82-(i*.724+time*(.83+i%7*.15))%2.27;
        const z=-.99+(i*1.295)%2.62;
        strokes.setXYZ(i*2,-2.975,y,z);
        strokes.setXYZ(i*2+1,-2.975,y-.055-.015*(i%4),z+.009);
      }
      strokes.needsUpdate=true;
    },
    dispose(){geometry.dispose();mist.dispose();drops.material.dispose();},
  };
}
