import * as THREE from "three";

// The roller, screen and beam share the same optical axis as the Blender lens.
export function cinema(scene,panel) {
  const rig=new THREE.Group();
  scene.add(rig);
  const screen=new THREE.Group();
  screen.position.set(2.36,3.16,.28);
  rig.add(screen);
  const slide=panel(screen,2.78,1.55,0,-.81,.018);
  const surface=screen.children[0];
  const rail=(w,h,y,color)=>{
    const obj=new THREE.Mesh(new THREE.BoxGeometry(w,h,.028),new THREE.MeshStandardMaterial({color}));
    obj.position.y=y;
    screen.add(obj);
    return obj;
  };
  rail(2.87,1.62,-.81,0x162328);
  rail(2.97,.073,0,0x354348);
  rail(2.97,.047,-1.62,0x233239);
  rail(.23,.054,-1.656,0xd77532);
  const beamGeometry=new THREE.BufferGeometry();
  beamGeometry.setAttribute("position",new THREE.Float32BufferAttribute([
    2.36,1.43,.996, .99,3.1,.31, 3.73,3.1,.31, 3.73,1.60,.31, .99,1.60,.31,
  ],3));
  beamGeometry.setIndex([0,1,2,0,2,3,0,3,4,0,4,1]);
  const beam=new THREE.Mesh(beamGeometry,new THREE.MeshBasicMaterial({color:0xffdc95,
    side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  const light=new THREE.PointLight(0xffbd61,0,1.45);
  light.position.set(2.36,1.62,1.1);
  rig.add(beam,light);
  const progress={value:0};
  return {
    surface,
    update({id,item,slideIndex}){
      if(id==="models") slide(item.title,item.meta,item.slides?.[slideIndex],true);
    },
    draw(id,move){
      move(progress,"value",id==="models"?1:0);
      const t=progress.value;
      rig.visible=t>.001;
      screen.scale.y=Math.max(.001,t);
      beam.material.opacity=Math.max(0,t-.6)*.047;
      light.intensity=t*1.45;
      surface.material.color.setScalar(.18+.82*t*t);
    },
    dispose(){
      rig.traverse(obj=>{
        if(obj.isMesh && obj!==surface){obj.geometry.dispose();obj.material.dispose();}
      });
      rig.removeFromParent();
    }
  };
}
