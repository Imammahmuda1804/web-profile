import { studyFigures,projectProof } from "./roleProof.mjs";
import { skillsByRole } from "./studioTour.mjs";

export function roleHash(id) {
  return Object.hasOwn(skillsByRole,id) ? String(id) : "cv-"+encodeURIComponent(id).replaceAll("~","%7E");
}

// Match a whole name, so Java, JavaScript and a single letter like R stay distinct.
export function skillEvidence(name,decks) {
  const term=name.trim().replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  if(!term)return [];
  const pattern=new RegExp("(^|[^\\p{L}\\p{N}])"+term+"(?![\\p{L}\\p{N}])","iu");
  const matches=values=>values.some(value=>value && pattern.test(value));
  return [
    ...decks.portofolio.filter(({project:p})=>matches([...p.tags,p.role,p.caseStudy?.solution,p.caseStudy?.process,p.caseStudy?.testing,p.description]))
      .map(card=>({source:"portofolio",card})),
    ...decks.experience.filter(c=>matches([c.text,c.detail,...(c.notes || [])])).map(card=>({source:"experience",card})),
    ...decks.certifications.filter(c=>matches([c.title,c.meta])).map(card=>({source:"certifications",card})),
  ];
}

export function roleEvidence(item,decks) {
  const links=item.examples.map(card=>({source:"portofolio",card}));
  if(item.credential>=0)links.unshift({source:"certifications",card:decks.certifications[item.credential]});
  const role=item.focus ?? item.role;
  const experience=decks.experience.find(c=>/inovindo/i.test(c.meta));
  if(experience && ["programmer","quality-assurance","system-analyst"].includes(role))
    links.push({source:"experience",card:experience});
  const pattern={
    programmer:/pengembangan aplikasi|application development/i,
    "system-analyst":/analisis.*sistem|system.*analysis/i,
    "quality-assurance":/pengujian|quality assurance|testing/i,
    "it-support":/deployment|infrastruktur|infrastructure/i,
    "digital-marketing":/marketing|pemasaran/i,
  }[role];
  if(pattern instanceof RegExp) for(const card of decks.skills) {
    if(pattern.test(card.title))links.push({source:"skills",card});
  }
  if(item.lead){
    const [source,...rest]=item.lead.split(":");
    const card=decks[source]?.find(c=>String(c.project?.id ?? c.key)===rest.join(":"));
    if(card)return [{source,card},...links.filter(l=>l.source!==source || l.card.key!==card.key)];
  }
  return links;
}

export function proofSummary(project,role,en) {
  if(!project || !role)return "";
  const line=projectProof(project,role,en);
  if(line)return line;
  if(role==="programmer")return project.tags.slice(0,5).join(" · ");
  const study=project.caseStudy;
  if(!study)return "";
  const sentences=value=>value?.split(/(?<=[.!?])\s+/u) || [];
  if(role==="quality-assurance"){
    return sentences(study.testing)[0] || sentences(study.result).find(line=>/black[ -]box|regression|regresi/i.test(line));
  }
  if(role==="system-analyst")return sentences(study.process || study.role)[0];
  if(role==="it-support")return [study.process,study.solution].flatMap(sentences)
    .find(line=>/deployment|configur|konfigurasi|WebGL|webhook|hosting|server/i.test(line));
  if(role==="digital-marketing")return sentences(study.context)[0];
  return "";
}

// Only present figures when the published study still documents them.
export function workSample(project,focus,en){
  const {caseStudy:study={},slug}=project;
  const process=study?.process || "";
  if(project.isRanah){
    const figures=studyFigures(project);
    const counts=figures.tests && ["",...figures.tests.map(String)];
    if(counts && focus==="quality-assurance")return {
      title:en?"Black-box test coverage":"Cakupan uji black box",
      rows:[["Web · "+(en?"Traveler":"Wisatawan"),counts[1]],["Web · Admin",counts[2]],["Mobile",counts[3]]]};
    if(focus==="system-analyst" && (figures.tests || /user stories.*sequence.*ERD/i.test(process)))return {
      title:en?"From requirements to data":"Dari kebutuhan ke data",
      rows:[[en?"Requirements":"Kebutuhan","User stories"],[en?"Interactions":"Interaksi","Sequence diagram"],["Database","ERD"]]};
    const reach=figures.reviews && figures.topics && ["",figures.reviews.toLocaleString(en?"en-US":"id-ID"),figures.topics];
    if(focus==="digital-marketing" && reach)return {title:en?"Review analysis":"Analisis ulasan",
      rows:[["Google Maps",reach[1]+(en?" reviews":" ulasan")],["BERTopic",reach[2]+(en?" topics":" topik")]]};
  }
  if(slug==="kpr-housing-platform" && /midtrans/i.test(study?.solution) && focus==="system-analyst")
    return {title:en?"Mortgage workflow":"Alur pengajuan KPR",rows:[
      ["01",en?"Estimate payments":"Simulasi angsuran"],["02",en?"Review documents":"Pemeriksaan berkas"],["03","Midtrans Snap"]]};
  if(slug==="lms-pt-inovindo" && /midtrans/i.test(study?.solution) && focus==="programmer")
    return {title:en?"Course purchase":"Pembelian kelas",rows:[["UI","Next.js"],["API","Laravel + MySQL"],[en?"Payment":"Pembayaran","Midtrans"]]};
  if(focus==="it-support" && projectProof(project,focus,en))
    return {title:en?"Studio display modes":"Mode tampilan studio",
      rows:[["WebGL 2","Three.js"],[en?"No WebGL":"Tanpa WebGL",en?"Still render":"Gambar statis"]]};
  return null;
}

export function monitorSample(role,en,credential){
  if(!role)return null;
  if(role.screen)return {file:role.title,heading:role.screen};
  if(role.focus==="digital-marketing" && credential?.certificate){
    const {issuer,issuedDate}=credential.certificate;
    const rows=[[en?"Issuer":"Penerbit",issuer],[en?"Issued":"Terbit",issuedDate]].filter(([,value])=>value);
    if(rows.length)return {file:role.title,heading:credential.title,rows};
  }
  if(role.focus==="programmer")return {file:"studio.js",heading:role.title,code:["const cards = projects","  .filter(p => !p.draft)","  .map(projectCard)"]};
  for(const {project,title} of role.examples){
    const sample=workSample(project,role.focus,en);
    if(sample)return {file:title,heading:sample.title,rows:sample.rows};
  }
  return {file:role.title,heading:role.examples[0]?.title || role.text || role.title};
}
