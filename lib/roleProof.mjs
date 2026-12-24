import { availableSections } from "./projectBlocks.mjs";

export function projectProof(project,focus,en,view){
  const sample=availableSections(project,view).find(s=>s.focus===focus && s.summary);
  return (en && sample?.summary_en) || sample?.summary || "";
}

export function rolePresentation(row,mapped,experiences,certifications,en){
  const focus=row.focus ?? row.id;
  const order=(row.projectOrder || []).map(String);
  function rank(card){
    if(row.lead==="portofolio:"+card.project.id)return -2;
    const at=order.indexOf(String(card.project.id));
    if(at>=0)return at;
    return order.length+Number(!availableSections(card.project).some(s=>s.focus===focus && s.preferred));
  }
  const examples=mapped.filter(card=>card.roles.includes(row.id)).sort((a,b)=>rank(a)-rank(b));
  const possible=[
    ...examples.map(card=>"portofolio:"+card.project.id),
    ...experiences.map(card=>"experience:"+card.key),
    ...certifications.map(cert=>"certifications:"+cert.id),
  ];
  const lead=possible.includes(row.lead)?row.lead:examples.length?"portofolio:"+examples[0].project.id:"";
  const credential=certifications.findIndex(c=>"certifications:"+c.id===lead);
  const first=examples[0]?.project;
  const projectLine=first && projectProof(first,focus,en);
  const intro=lead.startsWith("portofolio:")?projectLine:"";
  const custom=!row.lead || row.lead===lead;
  const opening=(custom && row.opening) || intro || experiences.find(c=>"experience:"+c.key===lead)?.text ||
    certifications.find(c=>"certifications:"+c.id===lead)?.name || first?.summary;
  const translated=en && row.path_en;
  const bytes=translated?row.bytes_en:row.bytes;
  const language=translated?"en":row.language;
  const fileInfo=[language==="id"?"Bahasa Indonesia":language==="en"?"English":"",translated?row.revised_en:row.revised,bytes?Math.ceil(bytes/1024)+" KB":""].filter(Boolean).join(" · ");
  return {examples,lead,credential,opening,projectLine:lead.startsWith("portofolio:")?opening:projectLine,
    fileInfo,url:translated || row.path,proofUrl:custom && row.proofUrl,proofImage:custom && row.proofImage,proofLabel:row.proofLabel};
}
