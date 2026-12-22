// Equirectangular material bake for a truncated icosahedron on a sphere.
// The first pentagon faces the viewer. Its ridges line up with the engraving.
import sharp from "sharp";
import {Vector3} from "three";

const N=2048,H=N/2,pi=Math.PI;
const ico=[new Vector3(0,0,1),new Vector3(0,0,-1)];
for(let i=0;i<10;i++){
  const a=i*pi/5;
  ico.push(new Vector3(2*Math.sin(a),2*Math.cos(a),i%2?-1:1).normalize());
}
const dot=1/Math.sqrt(5),corner=Math.sqrt(5+4*dot);
const pentagon=ico.map(n=>n.clone().multiplyScalar(corner/(2+dot)));
const sides=[...pentagon];
for(let i=0;i<12;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
  const a=ico[i],b=ico[j],c=ico[k];
  if(Math.min(a.dot(b),a.dot(c),b.dot(c))>0)
    sides.push(a.clone().add(b).add(c).multiplyScalar(corner/(3+6*dot)));
}
if(sides.length!==32)throw Error("Panel construction");
const distance=sides.map(a=>sides.map(b=>1/a.distanceTo(b)));
const data=Buffer.alloc(N*H*3);
const points=(r,n)=>Array.from({length:n},(_,i)=>{
  const a=2*pi*i/n;
  return [r*Math.sin(a),-r*Math.cos(a)];
});
const badge=`<svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(128 79)" stroke="white" fill="none" stroke-width="2">
    ${Array.from({length:15},(_,i)=>{const x=(i-7)*2.7,h=42-Math.abs(x)*.94;return `<path stroke-width="1" d="M${x},${-h}V${h}"/>`;}).join("")}
    <circle r="23" fill="black"/><polygon points="${points(9,5).join(" ")}"/>
    <polygon points="${points(15,5).join(" ")}" transform="rotate(36)"/>
    ${points(9,5).map(([x,y])=>`<path d="M${x},${y}L${x*2.5},${y*2.5}"/>`).join("")}
  </g>
  <g fill="white" font-family="Arial,sans-serif" font-size="24" text-anchor="middle">
    <text x="128" y="149">BALLON</text><text x="128" y="175">D’OR</text>
  </g>
</svg>`;
const ink=await sharp(Buffer.from(badge),{density:216}).resize(256).flatten({background:"#000"}).greyscale().raw().toBuffer();
const normal=new Vector3();
for(let y=0;y<H;y++){
  const b=pi*(.5-(y+.5)/H);
  for(let x=0;x<N;x++){
    const a=2*pi*((x+.5)/N-.5);
    normal.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
    let first=-1,second=-1,top=-2,runner=-2;
    for(let i=0;i<32;i++){
      const d=normal.dot(sides[i]);
      if(d>top){runner=top;second=first;top=d;first=i;}
      else if(d>runner){runner=d;second=i;}
    }
    const edge=(top-runner)*distance[first][second];
    const x0=x-N/2+128,y0=y-H/2+128;
    const mark=x0>=0 && x0<256 && y0>=0 && y0<256?ink[y0*256+x0]:0;
    const p=3*(y*N+x);
    // R is padded leather relief, G is panel pigment, B is gold lettering.
    data[p]=Math.max(0,Math.round(255-185*Math.exp(-((edge/.0105)**2))-62*Math.exp(-edge/.055)));
    const panel=.18+.82*(1-Math.exp(-((edge/.006)**2)));
    data[p+1]=Math.round((first<12?9:235)*panel);
    data[p+2]=mark;
  }
}
await sharp(data,{raw:{width:N,height:H,channels:3}}).png({compressionLevel:9}).toFile("public/studio/panels23.png");
