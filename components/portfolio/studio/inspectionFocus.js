import * as THREE from "three";

// Orthographic depth is linear. Keep the object sharp and blur only pixels
// behind it. Reject foreground samples to keep outlines clean.
export function inspectionFocus(){
  const quadScene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,0,2);
  const uniforms={image:{value:null},depthMap:{value:null},focal:{value:0},pixel:{value:new THREE.Vector2()},strength:{value:0}};
  const material=new THREE.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:`uniform sampler2D image,depthMap;
      uniform float focal,strength;
      uniform vec2 pixel;varying vec2 vUv;
      void main(){
        float d=texture2D(depthMap,vUv).x;
        float blur=smoothstep(.003,.024,d-focal)*strength;
        vec4 col=texture2D(image,vUv);
        float weight=1.;
        if(blur>.01 && d<1.){
          for(int i=0;i<12;i++){
            float angle=float(i)*2.39996;
            vec2 uv=vUv+vec2(cos(angle),sin(angle))*sqrt(float(i)+1.)*pixel*blur;
            float keep=step(focal+.002,texture2D(depthMap,uv).x);
            col+=texture2D(image,uv)*keep;
            weight+=keep;
          }
        }
        gl_FragColor=col/weight;
        #include <colorspace_fragment>
      }`});
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
  quadScene.add(quad);
  let target;
  return {
    draw(renderer,scene,lens,distance,strength){
      if(strength<=0){renderer.render(scene,lens);return;}
      const {width,height}=renderer.domElement;
      if(!target)target=new THREE.WebGLRenderTarget(width,height,{depthTexture:new THREE.DepthTexture(width,height),samples:2});
      target.setSize(width,height);
      uniforms.image.value=target.texture;
      uniforms.depthMap.value=target.depthTexture;
      uniforms.focal.value=(distance-lens.near)/(lens.far-lens.near);
      uniforms.strength.value=strength;
      uniforms.pixel.value.set(1.25/width,1.25/height);
      renderer.setRenderTarget(target);
      renderer.render(scene,lens);
      renderer.setRenderTarget(null);
      renderer.render(quadScene,camera);
    },
    dispose(){target?.dispose();material.dispose();quad.geometry.dispose();},
  };
}
