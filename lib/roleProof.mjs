// One structured snapshot of the documented thesis results for pre-editor records.
const thesisFigures={tests:[22,20,6],reviews:12504,topics:52,accuracy:90.61};
export function studyFigures(project){
  if(project.proof)return project.proof;
  return project.isRanah && ["tourism-bi-platform","project-1789027087178"].includes(project.slug)?thesisFigures:{};
}

export function projectProof(project,focus,en){
  const {tests,reviews}=studyFigures(project);
  if(project.isRanah){
    if(focus==="quality-assurance" && tests){
      const n=tests.reduce((a,b)=>a+b,0);
      return en?"I tested "+n+" scenarios across the visitor site, admin panel and mobile app."
        :"Saya menguji "+n+" skenario di situs wisatawan, panel admin, dan aplikasi seluler.";
    }
    if(focus==="system-analyst")return en?"I mapped traveler and admin needs to user flows and a database design."
      :"Saya memetakan kebutuhan wisatawan dan admin ke alur penggunaan dan rancangan basis data.";
    if(focus==="digital-marketing" && reviews)return en?"I analyzed "+reviews.toLocaleString("en-US")+" reviews to identify topics visitors discussed."
      :"Saya menganalisis "+reviews.toLocaleString("id-ID")+" ulasan untuk menemukan topik yang dibahas pengunjung.";
  }
  if(project.slug==="kpr-housing-platform" && focus==="programmer")return en?"I connected mortgage applications to Midtrans payments."
    :"Saya menghubungkan pengajuan KPR dengan pembayaran Midtrans.";
  if(project.slug==="tourism-bi-platform" && !project.isRanah && focus==="it-support")return en?"I configured a fallback for browsers without WebGL and checked that projects and CVs stayed accessible."
    :"Saya menyiapkan tampilan cadangan dan memeriksa akses proyek serta CV saat WebGL gagal.";
  return "";
}

export function rolePresentation(row,mapped,experiences,certifications,en){
  const focus=row.focus ?? row.id;
  const preferred=focus==="programmer"?"kpr-housing-platform":focus==="it-support"?"tourism-bi-platform":"";
  const order=(row.projectOrder || []).map(String);
  function rank(card){
    if(row.lead==="portofolio:"+card.project.id)return -2;
    const at=order.indexOf(String(card.project.id));
    if(at>=0)return at;
    return order.length+Number(preferred?card.key!==preferred:!card.project.isRanah);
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
