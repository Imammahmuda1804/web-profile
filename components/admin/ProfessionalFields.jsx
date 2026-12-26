import {sectionOrder,references} from "@/lib/professional.mjs";
import {blockContent,blockOrder,blockLabels,hasBlockContent,visibleIn} from "@/lib/projectBlocks.mjs";

const sectionNames={projects:"Proyek",experience:"Pengalaman",skills:"Keahlian",credentials:"Pendidikan dan sertifikat"};

function Targets({project}){
  const content=blockContent(project);
  return blockOrder(project).filter(b=>visibleIn(b,"professional") && hasBlockContent(b.key,content[b.key])).map(b=>
    <option key={b.key} value={b.key}>{b.title || blockLabels[b.key]?.[0] || content[b.key]?.title || b.key}</option>);
}

export function ApplicationFields({row,edit,project}){
  const order=sectionOrder(row);
  function move(i,by){
    const next=order.slice();
    next.splice(i+by,0,...next.splice(i,1));
    edit({readingOrder:next});
  }
  return <details className="cms-project-group">
    <summary>Urutan halaman dan tujuan bukti profesional</summary>
    <div className="cms-project-group-body">
      {project && <label>Buka pada proyek {project.title}
        <select value={row.targetBlock || ""} onChange={event=>edit({targetBlock:event.target.value || undefined})}>
          <option value="">Otomatis sesuai posisi</option>
          <option value="overview">Ringkasan proyek</option>
          <Targets project={project}/>
        </select>
      </label>}
      <p>Bagian kosong otomatis dilewati. CV dan kontak tetap di akhir halaman.</p>
      {order.map((id,i)=><div key={id} className="flex gap-2 items-center flex-wrap">
        <span className="grow">{i+1}. {sectionNames[id]}</span>
        {[-1,1].map(by=><button key={by} type="button" disabled={!order[i+by]} className="admin-button"
          aria-label={(by<0?"Naikkan ":"Turunkan ")+sectionNames[id]} onClick={()=>move(i,by)}>{by<0?"Naik":"Turun"}</button>)}
      </div>)}
      <button type="button" className="admin-button" disabled={!row.readingOrder} onClick={()=>edit({readingOrder:undefined})}>Gunakan urutan otomatis</button>
    </div>
  </details>;
}

export function ProjectRelations({data,project,update}){
  if(!data)return null;
  const groups=[["experience","Pengalaman",data.experiences],["education","Pendidikan",data.education],
    ["achievement","Prestasi",data.achievements],["certificate","Sertifikat",data.certifications],
    ["skill","Keahlian",data.skillCategories.filter(g=>g.projectIds?.some(id=>String(id)===String(project.id)))]];
  const orphans=(project.relations || []).filter(rel=>!groups.some(([source,,items])=>
    rel.source===source && items.some(item=>String(item.id)===String(rel.id))));
  return <details className="cms-project-group">
    <summary>Tautan dari pengalaman, pendidikan, sertifikat dan keahlian</summary>
    <div className="cms-project-group-body">
      <p>Pilih bagian tujuan di proyek ini. Kelompok keahlian mengambil daftar proyek dari menu Keahlian.</p>
      {orphans.map(rel=><div key={rel.source+"-"+rel.id}>
        {groups.find(([source])=>source===rel.source)?.[1]} #{rel.id} sudah tidak terhubung.
        <button type="button" className="admin-button" onClick={()=>update({...project,
          relations:project.relations.filter(entry=>entry!==rel)})}>Hapus tautan</button>
      </div>)}
      {groups.map(([source,label,items])=>items.length>0 && <fieldset key={source}>
        <legend>{label}</legend>
        {items.map(item=>{
          const relation=references(project,source,item.id);
          function link(value){
            const relations=(project.relations || []).filter(r=>r!==relation);
            if(value)relations.push({source,id:item.id,block:value==="overview"?undefined:value});
            update({...project,relations});
          }
          return <label key={item.id} className="block my-2">{item.title || item.name || item.institution}
            <select className="admin-input w-full" value={relation?.block || (relation?"overview":"")} onChange={event=>link(event.target.value)}>
              <option value="">{source==="skill"?"Bawaan dari Keahlian":"Tidak ditautkan"}</option>
              <option value="overview">Ringkasan proyek</option>
              <Targets project={project}/>
            </select>
          </label>;
        })}
      </fieldset>)}
    </div>
  </details>;
}
