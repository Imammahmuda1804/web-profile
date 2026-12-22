// Build the web assets from the Blender exports. Run from the repository root.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { MeshoptSimplifier } from "meshoptimizer/simplifier";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const folder = "studio/renders/revision/";
const source = await readFile(folder+"raw.glb");
const end = 20 + source.readUInt32LE(12);
const scene = JSON.parse(source.toString("utf8",20,end));
for (const node of scene.nodes) node.name = node.name.replace(/^SM_Web_/,"");
const binary = source.subarray(end + 8);
const extension = "EXT_meshopt_compression";
const blocks = [];
let offset = 0;
await Promise.all([MeshoptEncoder.ready,MeshoptSimplifier.ready]);
// A second index stream reuses the positions, colours and normals of the
// near mesh. Store the accessor number on the node for the browser loader.
const reduced=new Map();
function input(index,Type,stride){
  const accessor=scene.accessors[index],view=scene.bufferViews[accessor.bufferView];
  return new Type(binary.buffer,binary.byteOffset+(view.byteOffset||0),accessor.count*stride);
}
for(const node of scene.nodes){
  const {indices,attributes}=scene.meshes[node.mesh].primitives[0];
  const index=scene.accessors[indices];
  // Keep UV islands intact on the kits and the longitude seam on both globes.
  if(attributes.TEXCOORD_0!=null)continue;
  if(index.count<1100 || ["Room","Desk","Cabinet","Memory"].includes(node.name))continue;
  const pos=input(attributes.POSITION,Float32Array,3);
  const src=input(indices,index.componentType===5123?Uint16Array:Uint32Array,1);
  const [small]=MeshoptSimplifier.simplify(Uint32Array.from(src),pos,3,Math.floor(src.length*.48/3)*3,.012,["Permissive"]);
  if(!small.length || small.length>=src.length*.89)continue;
  const array=src.constructor.from(small);
  const bufferView=scene.bufferViews.length;
  scene.bufferViews.push({buffer:0,byteLength:array.byteLength,target:34963});
  node.extras={farIndices:scene.accessors.length};
  scene.accessors.push({bufferView,componentType:index.componentType,count:array.length,type:"SCALAR"});
  reduced.set(bufferView,new Uint8Array(array.buffer));
}
assert.equal(scene.buffers.length,1);
assert.equal(scene.bufferViews.length,scene.accessors.length);
for (const accessor of scene.accessors) {
  const view = scene.bufferViews[accessor.bufferView];
  assert(!view.extensions && !accessor.byteOffset && !view.byteStride);
  const bytes = reduced.get(accessor.bufferView) || binary.subarray(view.byteOffset,view.byteOffset+view.byteLength);
  const byteStride = bytes.length / accessor.count;
  const mode = view.target === 34963 ? "TRIANGLES" : "ATTRIBUTES";
  const encoded = MeshoptEncoder.encodeGltfBuffer(bytes,accessor.count,byteStride,mode,0);
  view.buffer = 1;
  view.extensions = {
    [extension]: { buffer:0, byteOffset:offset, byteLength:encoded.length, byteStride, count:accessor.count, mode },
  };
  const padding = (4 - encoded.length % 4) % 4;
  blocks.push(encoded,Buffer.alloc(padding));
  offset += encoded.length + padding;
}
scene.buffers[0].extensions = { [extension]: { fallback:true } };
scene.buffers.unshift({byteLength:offset});
scene.extensionsUsed = [...(scene.extensionsUsed || []),extension];
scene.extensionsRequired = [...(scene.extensionsRequired || []),extension];
const json = Buffer.from(JSON.stringify(scene));
const aligned = (json.length + 3) & ~3;
const header = Buffer.alloc(20);
header.write("glTF");
header.writeUInt32LE(2,4);
header.writeUInt32LE(28 + aligned + offset,8);
header.writeUInt32LE(aligned,12);
header.write("JSON",16);
const bin = Buffer.alloc(8);
bin.writeUInt32LE(offset);
bin.write("BIN",4);
const result = Buffer.concat([header,json,Buffer.alloc(aligned-json.length,32),bin,...blocks]);

// Decode with the browser's loader before replacing the public asset.
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const { scene: root, parser } = await loader.parseAsync(Uint8Array.from(result).buffer,"");
let tris = 0,far = 0;
for (const node of root.children) {
  assert(node.isMesh && node.geometry.attributes.color);
  tris += node.geometry.index.count / 3;
  const low=node.userData.farIndices;
  const indices=low==null?node.geometry.index:await parser.getDependency("accessor",low);
  assert(indices.array.every(i=>i<node.geometry.attributes.position.count));
  far+=indices.count/3;
}
console.log("Overview detail",far,"triangles",reduced.size,"simplified meshes");
assert(far<tris*.86 && tris<150000);
assert(root.getObjectByName("Module4") && root.getObjectByName("Folder2"));
console.log(root.children.length,"parts,",tris,"triangles,",source.length,"->",result.length,"bytes");
await writeFile("public/studio/studio.glb",result);
if(process.argv.includes("--mesh-only"))process.exit(0);
const shots=JSON.parse(await readFile("components/portfolio/studio/shots.json","utf8"));
for (const name of ["night","day","Projector", ...Object.keys(shots).filter(k=>k!=="home"&&k!=="models")]) {
  await sharp(folder + name + ".png").webp({quality:89,effort:5}).toFile("public/studio/" + name + ".webp");
}
