// Blocks describe presentation. Text, files and diagrams stay in their original CMS fields.
export const blockLabels = {
  media:["Galeri proyek","Project gallery"],
  metrics:["Angka utama","Key figures"],
  contribution:["Kontribusi saya","My contribution"],
  result:["Hasil proyek","Outcome"],
  context:["Masalah pengguna","User needs"],
  solution:["Solusi","Solution"],
  description:["Tentang proyek","About the project"],
  process:["Keputusan dan proses","Decisions and process"],
  timeline:["Linimasa proses","Project timeline"],
  design:["Rancangan sistem","System design"],
  testing:["Pengujian","Testing"],
  lessons:["Pelajaran yang saya ambil","What I learned"],
  tools:["Teknologi dan alat","Tools and technologies"],
  files:["Lampiran","Documents"],
  team:["Pembagian tugas tim","Team responsibilities"],
  limitations:["Batasan proyek","Project limitations"],
};

export const sectionId=(s,i)=>s.uid ?? String(i);
export const sectionKey=(s,i)=>"section:"+sectionId(s,i);
const defaults={testing:"quality-assurance",design:"system-analyst",solution:"programmer"};
export const defaultPriorities=(key,section)=>[section?.focus || defaults[key]].filter(Boolean);
const highlights=["media","metrics","contribution","result"];

export function blockOrder(project){
  const keys=new Set([...Object.keys(blockLabels),...(project.sections || []).map(sectionKey)]);
  const rows=(project.blocks || []).filter(b=>keys.delete(b.key));
  return [...rows,...Array.from(keys,key=>({key}))];
}

export function visibleIn(block,view){
  return !block?.view || block.view==="both" || block.view===view;
}

export function blockVisible(project,key,view){
  return visibleIn(project.blocks?.find(row=>row.key===key),view);
}

export function availableSections(project,view){
  const sections=project.sections || [];
  if(!project.blocks?.length)return sections;
  const byKey=new Map(sections.map((s,i)=>[sectionKey(s,i),s]));
  return blockOrder(project).filter(b=>byKey.has(b.key) && visibleIn(b,view)).map(b=>byKey.get(b.key));
}

export function presentationMedia(project){
  const media=project.media || [];
  const gallery=media.filter(m=>m.type==="video" || m.demo || m.gallery!==false)
    .sort((a,b)=>Number(!!b.demo)-Number(!!a.demo));
  return gallery.length?gallery:media.filter(m=>m.cover);
}

// Works on raw CMS records and localized records. Empty sources never reserve space.
export function blockContent(project){
  const study=project.caseStudy || {};
  const media=presentationMedia(project);
  const data={
    media:media.length || project.links?.figmaEmbed ? media : null,
    metrics:project.metrics,contribution:study.role,result:study.result,context:study.context,
    solution:study.solution,description:project.description?.trim()!==project.summary?.trim()?project.description:null,
    process:study.process,timeline:project.processSteps,design:study.diagrams,
    testing:study.testing,lessons:study.lessons,tools:project.tags,files:project.attachments,
    team:study.team,limitations:study.limitations,
  };
  for(const [i,s] of (project.sections || []).entries())data[sectionKey(s,i)]=s;
  return data;
}

export function hasBlockContent(key,value){
  if(typeof value==="string")return !!value.trim();
  if(Array.isArray(value))return key==="media" || value.length>0;
  return !!value;
}

export function projectBlocks(project,{lang="id",view="professional",role,focus}={}){
  const content=blockContent(project);
  const entries=[];
  const seen=new Set([project.summary?.trim()].filter(Boolean));
  for(const row of blockOrder(project)){
    const {key,mode="auto"}=row;
    const value=content[key];
    if(!visibleIn(row,view) || !hasBlockContent(key,value))continue;
    if(typeof value==="string"){
      if(seen.has(value.trim()))continue;
      seen.add(value.trim());
    }
    const custom=key.startsWith("section:");
    const title=custom?value.title:(lang==="en"?row.title_en?.trim():null) || row.title?.trim() ||
      blockLabels[key][lang==="en"?1:0];
    const targets=row.roles ?? defaultPriorities(key,custom?value:null);
    const priority=targets.some(id=>id===String(role ?? "") || id===String(focus ?? ""));
    // Explicit choices outrank inferred matches. Sort ties in the editor's order.
    const rank=priority?(row.roles?3:custom?2:1):0;
    entries.push({named:!!row.title || !!row.title_en,key,title,value,custom,mode,rank});
  }
  const best=Math.max(0,...entries.map(b=>b.rank));
  const lead=best && entries.find(b=>b.rank===best);
  const featured=entries[0]?.key==="media" && entries[0].mode==="auto";
  if(lead && lead!==entries[0]){
    entries.splice(entries.indexOf(lead),1);
    entries.splice(featured?1:0,0,lead);
  }
  return entries.map(b=>{
    const primary=b===lead;
    const inline=b.mode==="auto" && (primary || highlights.includes(b.key) || entries.length===1);
    return {...b,primary,inline,open:b.mode==="open",
      group:inline || primary || b.open?"summary":b.custom || b.key==="testing" || b.key==="files"?"evidence":"detail"};
  });
}
