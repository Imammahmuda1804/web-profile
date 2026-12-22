import * as THREE from "three";

// The four UV sets are laid out in the active Blender file. glTF uses a
// top-left texture origin. Preserve this convention for the external maps.
export function dressFootballProps(parts,base,request) {
  const loader=new THREE.TextureLoader();
  const maps=[],finishes=[];
  function texture(file,srgb=false){
    const map=loader.load("/studio/"+file,request);
    map.flipY=false;
    if(srgb)map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    maps.push(map);
    return map;
  }
  function assign(key,define,options){
    const m=base.clone();
    m.defines={...m.defines,[define]:1};
    Object.assign(m,options);
    parts[key].material=m;
    finishes.push(m);
  }
  const bumpMap=texture("panels23.png");
  bumpMap.wrapS=THREE.RepeatWrapping;
  assign("Football","MATCH_LEATHER",{bumpMap,bumpScale:.0065,roughness:.46});
  assign("GoldenBall","MATCH_GOLD",{bumpMap,bumpScale:.0038,roughness:.2,metalness:.91});
  assign("Jersey","MATCH_KIT",{map:texture("jersey23.jpg",true),roughness:.72});
  parts.Jersey.material.defines.STUDIO_JERSEY=1;
  assign("Scarf","MATCH_KIT",{map:texture("scarf23.jpg",true),roughness:.93});
  return ()=>{maps.forEach(m=>m.dispose());finishes.forEach(m=>m.dispose());};
}

export const matchPigment=`
  #ifdef MATCH_LEATHER
    vec3 panel=texture2D(bumpMap,vBumpMapUv).rgb;
    float tooth=fract(52.982*fract(dot(floor(vBumpMapUv*vec2(2670.,1335.)),vec2(.06711,.005837))));
    diffuseColor.rgb*=mix(vec3(.004,.007,.013),vec3(.95,.92,.88),pow(panel.g,1.63))*(.923+.154*tooth);
  #endif
  #ifdef STUDIO_JERSEY
    // Interlocking knit follows the shirt UVs. Blend to solid pigment before
    // stitches fall below a pixel in the room view.
    vec2 stitch=vMapUv*vec2(226.,340.);
    vec2 footprint=fwidth(stitch);
    float detail=1.-smoothstep(.23,.55,max(footprint.x,footprint.y));
    float rib=cos(6.283185*stitch.x);
    float knit=sin(6.283185*stitch.y+1.72*rib);
    diffuseColor.rgb*=1.+detail*(.037*rib+.062*knit);
  #elif defined(MATCH_KIT)
    vec2 thread=vMapUv*vec2(440.,665.);
    float fade=1.-smoothstep(.2,.63,max(fwidth(thread.x),fwidth(thread.y)));
    diffuseColor.rgb*=1.-.052*fade*(1.+sin(thread.x*6.283)*cos(thread.y*6.283));
  #endif
`;

// Local reflections of the window, ceiling strips and warm floor. Analytic
// lighting avoids a cube capture on each frame or an extra HDR download.
export const trophyLight=`
  #ifdef STUDIO_JERSEY
    // Soft grazing reflection from the knit at the creases and cuff edges.
    float nap=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
    outgoingLight+=nap*(.095*diffuseColor.rgb+vec3(.007,.007,.009));
  #endif
  #ifdef MATCH_GOLD
    vec3 ref=inverseTransformDirection(reflect(vec3(0.,0.,-1.),normal),viewMatrix);
    vec3 plate=texture2D(bumpMap,vBumpMapUv).rgb;
    float band=smoothstep(-.24,-.17,ref.y)*(1.-smoothstep(.04,.085,ref.y));
    float ceiling=smoothstep(.12,.59,ref.y);
    float floorLight=1.-smoothstep(-.91,-.19,ref.y);
    float azimuth=atan(ref.x,ref.z);
    float room=.026+.144*ceiling+.18*floorLight+.028*sin(azimuth*9.)*sin(azimuth*9.);
    room*=1.-.79*band;
    room+=.12*smoothstep(.22,.55,sin(azimuth*8.+.38))*floorLight;
    float windows=smoothstep(.66,.94,cos(azimuth*6.+.2))*smoothstep(.02,.22,ref.y)*(1.-smoothstep(.52,.66,ref.y));
    float strips=pow(max(0.,dot(ref,normalize(vec3(-.65,.61,.58)))),74.)*4.
      +pow(max(0.,dot(ref,normalize(vec3(.72,.38,.54)))),95.)*6.
      +pow(max(0.,dot(ref,normalize(vec3(-.2,.72,-.67)))),75.)*3.;
    float lights=.61*windows+strips+.28*exp(-abs(ref.y-.75)*96.)*smoothstep(-.4,.5,sin(azimuth*4.));
    float facet=step(.692,vColor.g/max(.001,vColor.r));
    vec3 metal=diffuseColor.rgb*vec3(1.,.91,.72);
    float seam=1.-smoothstep(.66,.89,plate.r);
    float lip=exp(-abs(plate.r-.73)*12.);
    outgoingLight=(outgoingLight*.49+metal*(room+lights))*(1.-.84*seam);
    outgoingLight+=metal*lip*(.51+lights);
    outgoingLight+=vec3(1.,.89,.57)*(.12*lights*lights+plate.b*.96);
    outgoingLight+=facet*.1*diffuseColor.rgb;
  #endif
`;
