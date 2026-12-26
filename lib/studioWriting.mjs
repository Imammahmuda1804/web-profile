export function experienceCard(entry) {
  return {key:entry.id,title:entry.title,image:entry.image,
    meta:[entry.subtitle,entry.date].filter(Boolean).join(" · "),
    text:entry.description || entry.bullets?.[0],contribution:entry.contribution,notes:entry.bullets};
}

export function educationCards(data,en) {
  const institution=value=>value?.split(" · ")[0].trim().toLowerCase().replaceAll(".","");
  function related(name){
    return data.experiences.find(x=>name && [x.title,x.subtitle].some(v=>institution(v)===institution(name)))?.id;
  }
  return [
    ...data.education.filter(x=>!(related(x.institution)!=null && /intern|magang/i.test(x.major || x.major_en)))
      .map(x=>({key:x.id,source:"education",exchangeKey:related(x.institution),title:x.institution,meta:x.period,
        text:[x.major,x.faculty,x.gpa && (en?"GPA "+x.gpa:"IPK "+String(x.gpa).replace(".",","))].filter(Boolean).join(" · "),tags:x.coursework})),
    ...data.achievements.map(x=>({key:x.id,source:"achievement",exchangeKey:related(x.institution),title:x.title,
      meta:[x.institution,x.period].filter(Boolean).join(" · "),text:x.description})),
  ];
}

export function skillCards(groups,all,logos=[],certificates=[]) {
  return groups.filter(group=>group.visible!==false && group.title && (group.items.length || group.description || group.application)).map(group=>{
    const examples=(group.projectIds || []).map(id=>all.find(c=>String(c.project.id)===String(id))).filter(Boolean);
    const credentials=(group.certificateIds || []).map(id=>certificates.findIndex(c=>String(c.id)===String(id))).filter(i=>i>=0);
    const skills=group.items.map(s=>({...s,logo:logos.find(l=>s.logoId!=null?String(l.id)===String(s.logoId):l.name.toLowerCase()===s.name.toLowerCase())?.image}));
    return {key:group.id,title:group.title,text:group.description,application:group.application,color:group.color,
      tags:skills.map(s=>s.name+(s.note?" ("+s.note+")":"")),skills,examples,credentials,example:examples[0]};
  });
}
