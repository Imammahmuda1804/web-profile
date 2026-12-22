// Keep presentation shortcuts local to the tour. Never mutate the CMS document.
export function projectWriting(project, en) {
  const personal = project.links?.repo?.replace(/\/$/,"")==="https://github.com/Imammahmuda1804/web-profile";
  if (personal && ["Website Portofolio Pribadi","Personal Portfolio Website","Studio Imam"].includes(project.title)) {
    const text=en
      ? "I built this studio with Blender and Three.js. I can publish projects through the CMS without exporting the model again."
      : "Saya membuat studio 3D dengan Blender dan Three.js. Proyek baru tampil lewat CMS.";
    const story=en ? {
      context:"Recruiters need to find relevant projects and a résumé without exploring the entire room.",
      role:"I mapped portfolio sections to objects in the room and designed how visitors move between them.",
      process:"I prepared the scene in Blender and compressed the web model with Meshopt. I checked the camera framing and text on wide and narrow screens.",
      solution:"The drawers show projects from the CMS. Three.js moves the camera to the selected object. When WebGL is unavailable, each view uses a Blender render.",
      lessons:"A visitor may need a résumé before the 3D scene finishes loading. The still views keep navigation and downloads available while the studio loads.",
      result:"Visitors can open a case study directly, switch languages and return to the same project. New CMS entries appear without rebuilding the model.",
    } : {
      context:"Perekrut perlu menemukan proyek yang relevan dan CV sesuai posisi tanpa harus menjelajahi seluruh ruangan.",
      role:"Saya memetakan isi portofolio ke benda di dalam studio dan merancang cara pengunjung berpindah di antaranya.",
      process:"Saya menyiapkan ruangan di Blender, mengompresi model dengan Meshopt, lalu memeriksa sudut kamera dan keterbacaan teks di layar lebar maupun sempit.",
      solution:"Laci menampilkan proyek dari CMS. Three.js mengarahkan kamera ke objek pilihan. Jika WebGL tidak tersedia, situs menampilkan hasil render Blender untuk setiap sudut.",
      lessons:"Perekrut bisa membutuhkan CV saat ruangan masih dimuat. Tampilan statis menjaga tombol unduh dan navigasi tetap berfungsi selama proses itu.",
      result:"Pengunjung bisa membuka studi kasus, berganti bahasa, dan kembali ke proyek yang sama. Proyek baru dari CMS tampil tanpa perlu mengekspor ulang model.",
    };
    const caseStudy={...story,lessons:project.caseStudy?.lessons ?? story.lessons,...Object.fromEntries(Object.entries(project.caseStudy || {}).filter(([,value])=>value))};
    const oldSummary=en?"I built this bilingual site so recruiters can review my projects and download a CV tailored to the role."
      :"Saya membuat situs dwibahasa ini agar perekrut bisa meninjau proyek saya dan mengunduh CV sesuai peran.";
    const summary=project.summary===oldSummary ? text : project.summary || text;
    return {...project,title:"Studio Imam",summary,caseStudy};
  }
  if(project.isRanah) {
    if(/IndoBERTweet.*BERTopic/is.test(project.caseStudy?.result) && project.caseStudy.lessons==null){
      project={...project,caseStudy:{...project.caseStudy,lessons:en?
        "Sentiment alone does not explain why travelers liked a destination. Grouping the reviews by topic makes it possible to see what they discussed."
        :"Sentimen saja belum menjelaskan alasan pengunjung menyukai sebuah destinasi. Pengelompokan topik membantu menunjukkan hal yang mereka bicarakan."}};
    }
    const oldDescription=/^(Sistem intelijen bisnis multi-platform|A multi-platform business intelligence system)/i;
    if(project.summary===project.description?.trim() && oldDescription.test(project.summary) && /12[.,]504/.test(project.caseStudy?.result)) return {...project,summary:en
      ? "I turned 12,504 Google Maps reviews into a dashboard for comparing destinations in West Sumatra."
      : "Saya membuat dasbor perbandingan wisata Sumatra Barat dari 12.504 ulasan Google Maps."};
  }
  if(project.slug==="kpr-housing-platform" && ["Website KPR dan Cicilan Rumah","Platform Pengajuan & Pembayaran KPR Rumah","Home Mortgage & Installment Website","Housing Mortgage (KPR) Application & Payment Platform"].includes(project.title)) {
    const oldSummary=en?"I built a mortgage application flow that connects installment estimates, document review, and Midtrans payments."
      :"Saya membangun alur pengajuan KPR yang menghubungkan simulasi angsuran, pemeriksaan dokumen oleh admin, dan pembayaran lewat Midtrans.";
    const summary=project.summary===oldSummary
      ? en?"I built the mortgage application flow, installment calculator and Midtrans payment integration."
        :"Saya membuat alur pengajuan KPR, kalkulator cicilan, dan pembayaran via Midtrans."
      : project.summary;
    const caseStudy=project.caseStudy;
    const lessons=en?"A payment can arrive after the applicant leaves the page. A Midtrans webhook lets the application update the payment status independently."
      :"Pembayaran bisa selesai setelah pemohon menutup halaman. Webhook Midtrans memungkinkan sistem memperbarui status pembayaran tanpa menunggu pemohon kembali.";
    return {...project,title:en?"Mortgage Application Platform":"Platform Pengajuan KPR",summary,
      caseStudy:caseStudy && caseStudy.lessons==null && /webhook/i.test(caseStudy.process)?{...caseStudy,lessons}:caseStudy};
  }
  return project;
}

export function experienceCard(entry,en) {
  const card={key:entry.id,title:entry.title,image:entry.image,meta:[entry.subtitle,entry.date?.replace(" - "," – ")].filter(Boolean).join(" · "),
    text:entry.description || entry.bullets?.[0],notes:entry.bullets};
  if(/inovindo/i.test(entry.subtitle) && /^(Mahasiswa Intern|Web Developer Intern)( \(Team Leader\))?$/.test(entry.title)) {
    card.title="Web Developer Intern";
    if(/^(Mengembangkan Learning Management System|Developed a full stack|Memimpin tim 3 orang|Led a team of)/i.test(entry.description)){
      card.text=en?"I led a team of three building an online learning platform with Laravel, MySQL and Midtrans."
        :"Saya memimpin tim tiga orang dalam pengembangan platform kelas daring dengan Laravel, MySQL, dan Midtrans.";
      card.detail=card.text;
      if(!card.notes?.length)card.notes=en
        ? ["Designed the database and course purchase flow.","Integrated Midtrans payments.","Tested access to course materials after payment."]
        : ["Merancang basis data dan alur pembelian kelas.","Mengintegrasikan pembayaran Midtrans.","Menguji akses ke materi setelah pembayaran."];
    }
  }
  if(entry.subtitle==="Pertukaran Mahasiswa Merdeka Batch 4" && /Padjadjaran/.test(entry.title)){
    card.title="Universitas Padjadjaran";
    card.meta=[en?"Merdeka Student Exchange":"Pertukaran Mahasiswa Merdeka",entry.date].join(" · ");
    card.detail=entry.description;
    card.text=en?"I spent a semester working with students from across Indonesia."
      :"Saya mengikuti pertukaran selama satu semester dan bekerja sama dengan mahasiswa dari berbagai daerah.";
  }
  return card;
}

export function educationCards(data,en) {
  const hasInternship=data.experiences.some(x=>/inovindo/i.test(x.subtitle));
  const degrees=data.education.filter(x=>!(hasInternship && /^pt\.? inovindo digital media$/i.test(x.institution.trim()) && /intern|magang/i.test(x.major || x.major_en)));
  return [
    ...degrees.map(x=>({key:x.id,title:x.institution.replace(/^Pt /,"PT "),meta:x.period?.replace(" - "," – "),
      text:[x.major,x.faculty?.replace("Information Technology Departement","Department of Information Technology"),x.gpa && (en?"GPA "+x.gpa:"IPK "+String(x.gpa).replace(".",","))].filter(Boolean).join(" · "),tags:x.coursework})),
    ...data.achievements.map(x=>({key:x.id,title:x.title,meta:[x.institution,x.period].filter(Boolean).join(" · "),text:x.description})),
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
