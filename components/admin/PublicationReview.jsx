import { useRef } from "react";
import { missingFields } from "@/lib/publication.mjs";
import { projectMapping } from "@/lib/studioTour.mjs";
import { cvCategories } from "@/lib/cv.mjs";
import { projectBlocks } from "@/lib/projectBlocks.mjs";
import { projectProof } from "@/lib/roleProof.mjs";
import { sameText } from "@/lib/professional.mjs";

function inspect(data,saved){
  const warnings=[];
  const warn=(section,key,message)=>warnings.push({section,key,message});
  const projects=data.projects.filter(p=>!p.draft);
  for(const p of projects){
    const missing=missingFields(p);
    const blocks=projectBlocks(p);
    const records={education:data.education,achievement:data.achievements,experience:data.experiences,
      skill:data.skillCategories.filter(group=>group.projectIds?.some(id=>String(id)===String(p.id))),certificate:data.certifications};
    if(p.relations?.some(rel=>!records[rel.source]?.some(item=>String(item.id)===String(rel.id)) ||
      (rel.block && !blocks.some(b=>b.key===rel.block))))missing.push("relasi atau tujuan bukti tidak tersedia");
    if(sameText(p.summary,p.caseStudy?.result) || sameText(p.summary,p.description))missing.push("ringkasan berulang");
    if((p.media || []).some(m=>!m.alt?.trim() || !m.alt_en?.trim()) ||
      p.images?.some(src=>src && !p.media?.some(m=>m.src===src && m.alt && m.alt_en)))missing.push("keterangan gambar ID/EN");
    const old=saved.projects.find(row=>row.id===p.id);
    const links=x=>JSON.stringify([x.websiteUrl,x.githubUrl,x.figmaUrl,x.links,x.slug,x.publicSlug,x.aliases]);
    if(old && links(p)!==links(old))missing.push("tautan berubah");
    if(missing.length)warn("projects",p.slug,(p.title || "Proyek baru")+" · "+missing.join(", "));
  }
  for(const row of cvCategories(data.profile)){
    const issues=[];
    if(!row.path)issues.push("PDF kosong");
    if(!row.label_en || (row.opening && !row.opening_en) || (row.summary && !row.summary_en))issues.push("terjemahan Inggris");
    if(row.proofImage && !(row.proofLabel && row.proofLabel_en))issues.push("keterangan gambar bukti");
    const old=saved.profile.cvRoles?.find(r=>r.id===row.id);
    if(old && (old.path!==row.path || old.path_en!==row.path_en || old.proofUrl!==row.proofUrl))issues.push("tautan PDF atau bukti berubah");
    const related=projects.filter(p=>row.projectOrder?row.projectOrder.map(String).includes(String(p.id)):projectMapping(p,data.studio?.assignments).roles.includes(row.id));
    const valid=[...related.map(p=>"portofolio:"+p.id),...data.experiences.map(e=>"experience:"+e.id),...data.certifications.map(c=>"certifications:"+c.id)];
    if(row.lead && !valid.includes(row.lead))issues.push("bukti utama tidak tersedia");
    const lead=related.find(p=>row.lead==="portofolio:"+p.id) ||
      (!row.lead && (related.find(p=>String(p.id)===String(row.projectOrder?.[0])) || related[0]));
    if(lead){
      if(row.targetBlock && row.targetBlock!=="overview" && !projectBlocks(lead).some(b=>b.key===row.targetBlock))issues.push("tujuan bukti sudah tidak tersedia");
      const proof=projectProof(lead,row.focus || row.id,false,"professional");
      if(sameText(row.opening || proof,proof || lead.summary) || sameText(row.opening_en,lead.summary_en))issues.push("pembuka berulang dengan proyek pertama");
    }
    if(row.available && !row.lead && !related.length && !(row.id==="digital-marketing" && data.certifications.some(c=>/digital marketing/i.test(c.name))))issues.push("belum ada bukti");
    if(issues.length)warn("cv",row.id,(row.label || "CV baru")+" · "+issues.join(", "));
  }
  for(const e of data.experiences)if(!e.title_en || (e.description && !e.description_en))warn("experiences",e.id,e.title+" · terjemahan Inggris");
  return warnings;
}

export default function PublicationReview({data,saved,jump,busy,sections}){
  const ref=useRef(null);
  const warnings=inspect(data,saved);
  const edits=Object.keys(data).filter(key=>JSON.stringify(data[key])!==JSON.stringify(saved[key]));
  const labels={featuredProjectSlugs:"Proyek pilihan",education:"Pendidikan",techStack:"Logo teknologi",socialLinks:"Tautan sosial"};
  return <details ref={ref} className="cms-fold">
    <summary>Tinjauan sebelum publikasi · {warnings.length} catatan</summary>
    <p>{edits.length?"Berubah · "+edits.map(key=>sections.find(s=>s.id===key)?.label || labels[key] || key).join(", "):"Belum ada perubahan."}</p>
    <p>{data.projects.filter(p=>p.draft).length} proyek tetap di draf. Catatan ini tidak menghalangi penyimpanan draf.</p>
    <div className="flex flex-col items-start gap-2">
      {warnings.map(({section,key,message})=><button type="button" className="admin-button" disabled={busy} key={section+key} onClick={()=>{ref.current.open=false;jump(section,key);}}>{message}</button>)}
      <button type="button" className="admin-button" disabled={busy} onClick={()=>jump("settings")}>Periksa tautan di Setelan</button>
    </div>
  </details>;
}
