export function experienceCard(entry,en) {
  const card={key:entry.id,title:entry.title,image:entry.image,meta:[entry.subtitle,entry.date?.replace(" - "," – ")].filter(Boolean).join(" · "),
    text:entry.description || entry.bullets?.[0],notes:entry.bullets};
  if(/inovindo/i.test(entry.subtitle) && /^(Mahasiswa Intern|Web Developer Intern)( \(Team Leader\))?$/.test(entry.title)) {
    card.title="Web Developer Intern";
    card.internship=/midtrans/i.test(entry.description);
    if(/^(Mengembangkan Learning Management System|Developed a full stack|Memimpin tim 3 orang|Led a team of)/i.test(entry.description)){
      card.text=en?"I led a team of three building an online learning platform with Laravel, MySQL and Midtrans."
        :"Saya memimpin tim tiga orang dalam pengembangan platform kelas daring dengan Laravel, MySQL, dan Midtrans.";
      card.detail=en?"Our team built a learning platform where students could choose a course, pay online and open the materials they purchased.":"Tim kami mengembangkan platform belajar daring. Peserta bisa memilih kelas, membayar, lalu membuka materi yang dibeli.";
    }
  }
  if(/Padjadjaran/.test(entry.title) && /Pertukaran|Exchange|PMM/i.test(entry.subtitle)){
    card.title="Universitas Padjadjaran";
    card.meta=[en?"Merdeka Student Exchange":"Pertukaran Mahasiswa Merdeka",entry.date].join(" · ");
    card.text=en?"I spent a semester at Universitas Padjadjaran working with students from across Indonesia."
      :"Selama satu semester di Universitas Padjadjaran, saya bekerja dalam tim bersama mahasiswa dari berbagai daerah.";
  }
  return card;
}

export function educationCards(data,en) {
  const hasInternship=data.experiences.some(x=>/inovindo/i.test(x.subtitle));
  const exchange=data.experiences.find(x=>/Padjadjaran/.test(x.title) && /Pertukaran|Exchange|PMM/i.test(x.subtitle));
  const degrees=data.education.filter(x=>!(hasInternship && /^pt\.? inovindo digital media$/i.test(x.institution.trim()) && /intern|magang/i.test(x.major || x.major_en)));
  return [
    ...degrees.map(x=>({key:x.id,exchangeKey:/Padjadjaran/.test(x.institution)?exchange?.id:undefined,title:x.institution.replace(/^Pt /,"PT "),meta:x.period?.replace(" - "," – "),
      text:[x.major,x.faculty?.replace("Information Technology Departement","Department of Information Technology"),x.gpa && (en?"GPA "+x.gpa:"IPK "+String(x.gpa).replace(".",","))].filter(Boolean).join(" · "),tags:x.coursework})),
    ...data.achievements.map(x=>{
      const exchangeKey=/Pertukaran|Exchange|PMM/i.test(x.title)?exchange?.id:undefined;
      const text=exchangeKey!=null?(en?"One semester in the national student exchange program.":"Satu semester dalam program pertukaran mahasiswa nasional."):x.description;
      return {key:x.id,exchangeKey,title:x.title,meta:[x.institution,x.period].filter(Boolean).join(" · "),text};
    }),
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
