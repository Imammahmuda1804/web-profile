export function projectProof(project,focus,en){
  const sample=project.sections?.find(s=>s.focus===focus && s.summary);
  return (en && sample?.summary_en) || sample?.summary || "";
}

export function rolePresentation(row,mapped,experiences,certifications,en){
  const focus=row.focus ?? row.id;
  const order=(row.projectOrder || []).map(String);
  function rank(card){
    if(row.lead==="portofolio:"+card.project.id)return -2;
    const at=order.indexOf(String(card.project.id));
    if(at>=0)return at;
    return order.length+Number(!card.project.sections?.some(s=>s.focus===focus && s.preferred));
  }
  const examples=mapped.filter(card=>card.roles.includes(row.id)).sort((a,b)=>rank(a)-rank(b));
  const intern=experiences.find(c=>/inovindo/i.test(c.meta));
  const credential=focus==="digital-marketing"?certifications.findIndex(c=>/digital marketing/i.test(c.name)):-1;
  const possible=[
    ...examples.map(card=>"portofolio:"+card.project.id),
    ...experiences.map(card=>"experience:"+card.key),
    ...certifications.map(cert=>"certifications:"+cert.id),
  ];
  const automatic=focus==="programmer" && intern?"experience:"+intern.key:
    credential>=0?"certifications:"+certifications[credential].id:examples.length?"portofolio:"+examples[0].project.id:"";
  const lead=possible.includes(row.lead)?row.lead:automatic;
  const first=examples[0]?.project;
  const projectLine=first && projectProof(first,focus,en);
  const intro=lead==="experience:"+intern?.key && intern
    ? en?"At PT Inovindo I integrated Midtrans and tested course access after payment."
      :"Saat magang di PT Inovindo, saya mengintegrasikan Midtrans dan menguji akses kelas setelah pembayaran."
    :lead==="certifications:"+certifications[credential]?.id && credential>=0
      ? en?"I earned a BNSP competency certificate in AI-based digital marketing.":"Saya memperoleh sertifikat kompetensi BNSP untuk pemasaran digital berbasis AI."
      :lead.startsWith("portofolio:")?projectLine:"";
  const custom=!row.lead || row.lead===lead;
  const opening=(custom && row.opening) || intro || experiences.find(c=>"experience:"+c.key===lead)?.text ||
    certifications.find(c=>"certifications:"+c.id===lead)?.name || first?.summary;
  const translated=en && row.path_en;
  const bundled=row.path==="/cv/imam-mahmuda-"+row.id+".pdf";
  const sizes={programmer:7976,"system-analyst":7323,"quality-assurance":7459,"digital-marketing":7077,"it-support":7655};
  const bytes=translated?row.bytes_en:row.bytes || (bundled && sizes[row.id]);
  const language=translated?"en":row.language ?? (bundled?"en":"");
  const fileInfo=[language==="id"?"Bahasa Indonesia":language==="en"?"English":"",translated?row.revised_en:row.revised,bytes?Math.ceil(bytes/1024)+" KB":""].filter(Boolean).join(" · ");
  return {examples,lead,credential,opening,projectLine:lead.startsWith("portofolio:")?opening:projectLine,
    fileInfo,url:translated || row.path,proofUrl:custom && row.proofUrl,proofImage:custom && row.proofImage,proofLabel:row.proofLabel};
}
