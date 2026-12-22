// Prepare a separate source package. Never change the working playlist or copy credentials.
import { cp, mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root=fileURLToPath(new URL("../",import.meta.url));
const output=join(root,"build");
await mkdir(output,{recursive:true});
const target=await mkdtemp(join(output,"original-audio-"));
const song=resolve(root,"public/studio/jendela-sore.mp3");
const filter=path=>!(/\.(mp3|ogg|m4a|wav|flac)$/i.test(basename(path))) || resolve(path)===song;
for(const key of ["app","components","data","lib","public","next.config.mjs","netlify.toml","proxy.js",
  "package.json","package-lock.json","postcss.config.mjs","jsconfig.json","eslint.config.mjs"]){
  await cp(join(root,key),join(target,key),{recursive:true,filter});
}
await writeFile(join(target,".env.production"),"NEXT_PUBLIC_STUDIO_ORIGINAL_AUDIO_ONLY=1\n");
console.log(target);
