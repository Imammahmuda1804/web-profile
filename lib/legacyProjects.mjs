// Upgrade pre-editor records once. Saved versioned rows (including intentionally
// empty fields) are authoritative. Never match a new project by its title or URL.
import { withRanahPresentation } from "./ranahPresentation.mjs";
import { projectSlug } from "./portfolioRoutes.mjs";

function legacyCopy(project, en) {
  const personal = (project.slug==="tourism-bi-platform" && !project.isRanah) || project.links?.repo?.replace(/\/$/,"")==="https://github.com/Imammahmuda1804/web-profile";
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
    const study=project.caseStudy;
    if(!en && study) {
      const localized={...study};
      if(/^Proyek Tugas Akhir .*traveler dan admin/.test(study.context))localized.context="Dalam tugas akhir ini, saya merancang dua alur. Wisatawan membandingkan destinasi dan admin mengolah ulasan Google Maps.";
      if(/^Mengikuti metodologi SDLC Waterfall:/.test(study.process))localized.process="Saya mencatat kebutuhan pengguna, lalu menggambar alur, diagram kasus penggunaan, dan diagram urutan di Draw.io. Diagram kelas dan ERD memandu rancangan basis data.";
      if(/^Dashboard web Next.js .*Vercel.*NestJS.*Railway.*FastAPI/.test(study.solution))localized.solution="Dasbor Next.js di Vercel dan aplikasi Flutter memakai API NestJS di Railway. FastAPI memproses ulasan, lalu PostgreSQL menyimpan hasilnya.";
      project={...project,caseStudy:localized};
    }
    if(/IndoBERTweet.*BERTopic/is.test(project.caseStudy?.result) && project.caseStudy.lessons==null){
      project={...project,caseStudy:{...project.caseStudy,lessons:en?
        "Sentiment alone does not explain why travelers liked a destination. Grouping the reviews by topic makes it possible to see what they discussed."
        :"Sentimen saja belum menjelaskan alasan pengunjung menyukai sebuah destinasi. Pengelompokan topik membantu menunjukkan hal yang mereka bicarakan."}};
    }
    const oldDescription=/^(Sistem intelijen bisnis multi-platform|A multi-platform business intelligence system)/i;
    if(project.summary===project.description?.trim() && oldDescription.test(project.summary) && project.caseStudy?.result) return {...project,summary:en
      ? "I built a dashboard that helps travelers compare West Sumatran destinations using Google Maps reviews."
      : "Saya membuat dasbor untuk membandingkan destinasi di Sumatra Barat berdasarkan ulasan Google Maps."};
  }
  if(project.slug==="kpr-housing-platform" && ["Website KPR dan Cicilan Rumah","Platform Pengajuan & Pembayaran KPR Rumah","Home Mortgage & Installment Website","Housing Mortgage (KPR) Application & Payment Platform"].includes(project.title)) {
    const oldSummary=en?"I built a mortgage application flow that connects installment estimates, document review, and Midtrans payments."
      :"Saya membangun alur pengajuan KPR yang menghubungkan simulasi angsuran, pemeriksaan dokumen oleh admin, dan pembayaran lewat Midtrans.";
    const summary=project.summary===oldSummary
      ? en?"Applicants can estimate installments, submit documents and track payments."
        :"Pemohon dapat menghitung cicilan, mengajukan berkas, dan memantau pembayaran."
      : project.summary;
    const initial=project.caseStudy;
    const caseStudy=!initial || en?initial:{...initial,
      solution:initial.solution?.replace("manajemen approval dokumen","persetujuan berkas"),
      result:initial.result?.replace("approval berkas","persetujuan berkas")};
    const lessons=en?"A payment can arrive after the applicant leaves the page. A Midtrans webhook lets the application update the payment status independently."
      :"Pembayaran bisa selesai setelah pemohon menutup halaman. Webhook Midtrans memungkinkan sistem memperbarui status pembayaran tanpa menunggu pemohon kembali.";
    return {...project,title:en?"Mortgage Application Platform":"Platform Pengajuan KPR",summary,
      caseStudy:caseStudy && caseStudy.lessons==null && /webhook/i.test(caseStudy.process)?{...caseStudy,lessons}:caseStudy};
  }
  return project;
}


const screens=[
  {
    id: "comparison", highlight: [2.5, 69, 64.5, 29],
    label: { id: "Bandingkan destinasi", en: "Compare destinations" },
    alt: { id: "Layar Ranah Insight dengan dua destinasi wisata berdampingan", en: "Ranah Insight showing two destinations side by side" },
    description: { id: "Saya menaruh dua destinasi bersebelahan agar wisatawan bisa membandingkan ringkasan ulasan tanpa membuka dua halaman.", en: "I put the destinations side by side so travelers can compare review summaries without opening two pages." },
  },
  {
    id: "sentiment", highlight: [72, 54, 26.5, 44],
    label: { id: "Baca sentimen", en: "Read sentiment" },
    alt: { id: "Ringkasan sentimen dengan distribusi ulasan menurut aspek destinasi", en: "Sentiment summary with reviews grouped by destination aspect" },
    description: { id: "Saya memisahkan sentimen menurut aspek, seperti akses dan fasilitas, supaya penilaian umum punya konteks.", en: "I grouped sentiment by aspect, such as access and facilities, to give the overall rating more context." },
  },
  {
    id: "topics", highlight: [4, 39, 92, 58],
    label: { id: "Jelajahi topik", en: "Explore topics" },
    alt: { id: "Peta pengalaman dari ulasan dengan kartu topik berulang", en: "Review experience map showing cards for recurring topics" },
    description: { id: "Saya menampilkan topik berulang sebagai kartu agar wisatawan bisa melihat apa yang sering dibahas dalam ulasan.", en: "I turned recurring topics into cards so travelers can see what people often mention in their reviews." },
  },
];
const stages=[
  { id: ["Ulasan masuk", "Ulasan Google Maps dikelompokkan berdasarkan destinasi agar wisatawan dapat membandingkan dua tempat."],
    en: ["Collect reviews", "Google Maps reviews were grouped by destination so travelers could compare two places."] },
  { id: ["Analisis teks", "IndoBERTweet membaca sentimen. BERTopic mengelompokkan ulasan menurut topik."],
    en: ["Analyze text", "IndoBERTweet classified sentiment. BERTopic grouped reviews by topic."] },
  { id: ["Sajikan ringkasan", "API NestJS menyajikan hasil analisis ke dasbor web Next.js dan aplikasi Flutter."],
    en: ["Display results", "The NestJS API delivers the analysis to the Next.js web dashboard and Flutter app."] },
];

const pair=(key,id,en)=>({[key]:id,[key+"_en"]:en});
const row=(label,value,label_en=label,value_en=value)=>({label,value,label_en,value_en});
const section=(kind,title,title_en,fields)=>({kind,title,title_en,...fields});
const shot=(src,alt,alt_en,fields)=>({type:"image",src,alt,alt_en,...fields});
const metric=(label,label_en,value,unit="")=>({label,label_en,value,unit});

function thesis(p){
  const proof=p.proof ?? {tests:[22,20,6],reviews:12504,topics:52,accuracy:90.61};
  const {tests,reviews,topics,accuracy}=proof;
  const count=tests?.reduce((a,b)=>a+b,0);
  const shelf=p.media.length===0;
  const labels={
    "8b3b03ab-3c31-4aff-a2a8-739f9dd4532f.png":["Cari tempat wisata dari beranda.","Search for a destination from the home page."],
    "1789028117449_xy3z89.png":["Buka daftar untuk memilih destinasi.","Open the list and choose a destination."],
    "1789028178606_2vc9nm.png":["Admin memantau tren dan sentimen ulasan.","Admins review trends and sentiment."],
  };
  for(const item of p.media){
    const caption=labels[item.src?.split("/").pop()?.split("?")[0]];
    if(caption && !item.alt && !item.description)Object.assign(item,pair("alt",...caption));
  }
  for(const s of screens){
    const src="/images/projects/ranah-insight-"+s.id+".webp";
    const existing=p.media.find(m=>m.src===src);
    const frame=shot(src,s.alt.id,s.alt.en,{demo:true,projector:shelf,gallery:s.id==="comparison",
      ...pair("label",s.label.id,s.label.en),...pair("description",s.description.id,s.description.en),
      highlight:s.highlight});
    if(existing) Object.assign(existing,{...frame,...existing,projector:existing.projector??true});
    else p.media.push(frame);
  }
  const stats=[
    metric("Ulasan Google Maps","Google Maps reviews",reviews),
    metric("Akurasi sentimen pada data uji","Sentiment accuracy on test data",accuracy,"%"),
    metric("Skenario uji black box","Black-box tests",count),
    metric("Topik ulasan","Review topics",topics),
  ];
  for(const stat of stats)if(stat.value!=null && !p.metrics.some(m=>m.label===stat.label))p.metrics.push(stat);
  if(tests)p.sections.push(
    section("sample","Cakupan uji black box","Black-box test coverage",{
      focus:"quality-assurance",preferred:true,
      ...pair("summary","Saya menguji "+count+" skenario di situs wisatawan, panel admin, dan aplikasi seluler.",
        "I tested "+count+" scenarios across the visitor site, admin panel and mobile app."),
      rows:[row("Web · Wisatawan",String(tests[0]),"Web · Traveler"),row("Web · Admin",String(tests[1])),row("Mobile",String(tests[2]))]}),
    section("details","Contoh uji · Perubahan profil tidak valid","Test case · Invalid profile update",{
      focus:"quality-assurance",rows:[
        row("Kondisi awal","Wisatawan sudah masuk dan memiliki profil tersimpan.","Initial state","A visitor is signed in and has a saved profile."),
        row("Langkah","Kosongkan satu kolom wajib pada profil, lalu simpan.","Action","Clear a required field and save the profile."),
        row("Hasil yang diharapkan","Sistem menolak perubahan, menampilkan pesan kesalahan, dan mempertahankan data sebelumnya.","Expected result","The app rejects the change, displays an error and retains the previous profile.")],
      ...pair("source","Tugas akhir · Tabel 4.12, alur wisatawan","Capstone · Table 4.12, visitor flow")}));
  p.sections.push(
    section("sample","Dari kebutuhan ke data","From requirements to data",{
      focus:"system-analyst",preferred:true,
      ...pair("summary","Saya memetakan kebutuhan wisatawan dan admin ke alur penggunaan dan rancangan basis data.",
        "I mapped traveler and admin needs to user flows and a database design."),
      rows:[row("Kebutuhan","User stories","Requirements"),row("Interaksi","Sequence diagram","Interactions"),row("Database","ERD")]}),
    section("details","Rancangan sistem · UML dan ERD","System design · UML and ERD",{
      focus:"system-analyst",image:"/studio/review-design-id.svg",image_en:"/studio/review-design-en.svg",
      ...pair("body","Admin perlu mengubah berkas ulasan menjadi grafik. Wisatawan perlu membandingkan destinasi berdasarkan topik.",
        "Admins need to turn review files into a chart. Travelers need to compare destinations by topic."),
      ...pair("source","Disarikan dari Gambar 3.14 dan 3.17 tugas akhir","Simplified from capstone figures 3.14 and 3.17")}),
    section("details","Metode dan sumber","Method and source",{
      ...pair("body","Dalam tugas akhir ini saya mengolah ulasan Google Maps. Saya mengelompokkan sentimen dengan IndoBERTweet, memetakan topik dengan BERTopic, lalu menguji alur web dan aplikasi seluler dengan pengujian black box dan regresi.",
        "My capstone study used Google Maps reviews. I classified sentiment with IndoBERTweet, grouped topics with BERTopic and tested the web and mobile flows with black-box and regression tests.")}),
    section("flow","Dari ulasan ke ringkasan","From reviews to insights",{
      rows:stages.map(stage=>row(...stage.id,...stage.en))}));
  if(reviews && topics)p.sections.push(section("sample","Analisis ulasan","Review analysis",{
    focus:"digital-marketing",preferred:true,
    ...pair("summary","Saya menganalisis "+reviews.toLocaleString("id-ID")+" ulasan untuk menemukan topik yang dibahas pengunjung.",
      "I analyzed "+reviews.toLocaleString("en-US")+" reviews to identify topics visitors discussed."),
    ...pair("body","Untuk wisatawan yang baru pertama berkunjung, saya akan membandingkan pembahasan akses antardestinasi dan membaca ulasan aslinya. Jika petunjuk arah sering menjadi kendala, saya akan menguji panduan singkat menuju pintu masuk.",
      "For first-time visitors, I would compare mentions of access across destinations and read the underlying reviews. If directions are a recurring concern, I would test a short guide showing how to reach the entrance."),
    rows:[row("Google Maps",reviews.toLocaleString("id-ID")+" ulasan","Google Maps",reviews.toLocaleString("en-US")+" reviews"),row("BERTopic",topics+" topik","BERTopic",topics+" topics")]}));
  if(/^(Sistem (Intelijen Bisnis dan Rekomendasi Destinasi Wisata|Business Intelligence Ulasan Destinasi Wisata \(Tugas Akhir\)))$/i.test(p.title))p.title="Ranah Insight";
  if(/^(Tourism Business Intelligence & Destination Recommendation System|Tourism Destination Review Business Intelligence System \(Final Project\))$/i.test(p.title_en))p.title_en="Ranah Insight";
  delete p.proof;
}

function mortgage(p){
  const cert=p.media.find(m=>m.src.endsWith("/1789027037963_0lqj93.png"));
  p.media=p.media.filter(m=>m!==cert && !["/proyek-3.png","/images/proyek-3.webp"].includes(m.src));
  if(cert){
    if(!p.attachments.some(a=>a.src===cert.src))p.attachments.push({src:cert.src,name:"Sertifikat kelas BuildWithAngga",name_en:"BuildWithAngga course certificate"});
    if(!p.media.length){
      p.media.push(shot("/studio/mortgage-id.svg","Diagram simulasi angsuran, persetujuan berkas, dan konfirmasi pembayaran",
        "Workflow diagram from installment estimate and document approval to payment confirmation",
        {src_en:"/studio/mortgage-en.svg",projector:false,shareImage:"/studio/mortgage-id.jpg",shareImage_en:"/studio/mortgage-en.jpg"}));
      for(const [name,id,en] of [
        ["estimate","Pilih rumah dan hitung angsuran bulanan.","Select a home and estimate payments."],
        ["files","Admin memeriksa berkas pengajuan.","An admin checks the submitted documents."],
        ["payment","Webhook Midtrans memperbarui status pembayaran.","A Midtrans webhook updates the payment status."],
      ])p.media.push(shot("/studio/kpr-"+name+".svg",id,en,{gallery:false}));
    }
    p.sections.push(section("details","Proyek latihan · BuildWithAngga","Course project · BuildWithAngga",{
      ...pair("body","Sertifikat kelas ada di lampiran.","The course certificate is attached below.")}));
  }
  if(/midtrans/i.test(p.caseStudy?.solution))p.sections.push(
    section("sample","Integrasi pembayaran","Payment integration",{focus:"programmer",preferred:true,
      ...pair("summary","Saya menghubungkan pengajuan KPR dengan pembayaran Midtrans.","I connected mortgage applications to Midtrans payments.")}),
    section("sample","Alur pengajuan KPR","Mortgage workflow",{focus:"system-analyst",
      rows:[row("01","Simulasi angsuran","01","Estimate payments"),row("02","Pemeriksaan berkas","02","Review documents"),row("03","Midtrans Snap")]}));
}

function studioSite(p){
  if(!p.media.length)p.media.push(
    shot("/studio/overview-live.jpg","Buka laci di studio 3D untuk memilih proyek dari CMS.","Open the drawers to explore projects from the CMS."),
    shot("/studio/overview-still.jpg","Tanpa WebGL, proyek yang sama tetap tersedia melalui menu.","Without WebGL, open the same projects through the menu."));
  p.sections.push(
    section("details","Coba alur CMS dan tampilan cadangan","Check the CMS and fallback views",{
      ...pair("body","Terbitkan proyek bergambar di CMS. Buka laci, pilih proyek itu, lalu lihat gambarnya di proyektor. Pilih Gambar studio di pengaturan dan ulangi. Ganti bahasa dari studi kasus, lalu unduh CV sesuai posisi.",
        "Publish a project with an image in the CMS. Find it in the drawer and open its images. Choose Still views in settings and repeat. Switch languages from the case study, then download the CV for your role.")}),
    section("sample","Mode tampilan studio","Studio display modes",{focus:"it-support",preferred:true,
      ...pair("summary","Saya menyiapkan tampilan cadangan dan memeriksa akses proyek serta CV saat WebGL gagal.","I configured a fallback for browsers without WebGL and checked that projects and CVs stayed accessible."),
      ...pair("body","Konfigurasi Netlify memakai Node.js 22 dan npm run build. Jika ruangan kosong, periksa mode tampilan di pengaturan. Pilih Gambar studio, periksa navigasi proyek dan unduhan PDF, lalu coba aktifkan 3D saat WebGL tersedia kembali.",
        "The Netlify configuration uses Node.js 22 and npm run build. If the room is blank, check display settings. Switch to still views, check project navigation and PDF downloads, then retry 3D when WebGL is available."),
      rows:[row("WebGL 2","Three.js"),row("Tanpa WebGL","Gambar statis","No WebGL","Still render")]}));
}

function migrateCopy(p){
  const study=p.caseStudy;
  const original={...p};
  for(const en of [false,true]){
    const suffix=en?"_en":"";
    const get=(obj,k)=>obj[k+suffix] || obj[k];
    const translated=study && Object.fromEntries(Object.keys(study).filter(k=>!k.endsWith("_en")).map(k=>[k,get(study,k)]));
    const input={...p,title:get(original,"title"),summary:get(original,"summary") || get(original,"description"),description:get(original,"description"),caseStudy:translated};
    const copy=legacyCopy(input,en);
    for(const key of ["title","summary"]){
      if(copy[key] && copy[key]!==input[key] && (!en || p[key+suffix] || p.description_en))p[key+suffix]=copy[key];
    }
    if(copy.caseStudy){
      p.caseStudy={...p.caseStudy};
      for(const [key,value] of Object.entries(copy.caseStudy)){
        if(value && value!==translated?.[key])p.caseStudy[key+suffix]=value;
      }
    }
  }
}

function upgrade(project,assignments){
  if(project.contentVersion===1)return project;
  const p={...project,contentVersion:1,media:(project.media || []).map(m=>({...m})),
    attachments:[...project.attachments || []],metrics:[...project.metrics || []],sections:[...project.sections || []]};
  for(const src of p.images || []){
    if(src && !src.startsWith("/placeholders/") && !p.media.some(m=>m.src===src))p.media.push({type:"image",src});
  }
  p.images=[];
  const canonical=projectSlug(project);
  if(canonical!==p.slug)p.publicSlug=canonical;
  const mortgageRow=p.slug==="kpr-housing-platform";
  const site=p.slug==="tourism-bi-platform" && !p.isRanah && canonical==="studio-imam";
  const thesisRow=p.isRanah && (["tourism-bi-platform","project-1789027087178","ranah-insight"].includes(p.slug)
    || /IndoBERTweet.*BERTopic/is.test(p.caseStudy?.result));
  if(site || mortgageRow || thesisRow)migrateCopy(p);
  if(thesisRow)thesis(p);
  else if(site)studioSite(p);
  else if(mortgageRow)mortgage(p);
  else if(p.slug==="lms-pt-inovindo" && /midtrans/i.test(p.caseStudy?.solution)){
    p.sections.push(section("flow","Alur pembelian kelas LMS","LMS purchase flow",{rows:[
      row("Pilih kelas","Pilih kelas yang ingin dibeli.","Select a course","Choose a course to purchase."),
      row("Bayar","Bayar lewat Midtrans.","Pay","Pay via Midtrans."),
      row("Akses","Buka materi dari akun pembeli.","Access","Open the course with the buyer’s account.")]}),
      section("sample","Pembelian kelas","Course purchase",{focus:"programmer",rows:[row("UI","Next.js"),row("API","Laravel + MySQL"),row("Pembayaran","Midtrans","Payment")]}));
  }
  const saved=assignments?.[p.slug];
  const key=saved?.roles?.join();
  if(saved && !saved.curated && ((thesisRow && key==="programmer,quality-assurance,system-analyst,it-support") ||
    (mortgageRow && key==="programmer,system-analyst,it-support,quality-assurance"))){
    assignments[p.slug]={...saved,curated:true,roles:thesisRow?["programmer","quality-assurance","system-analyst","digital-marketing"]:["programmer","system-analyst"]};
  }
  delete p.isRanah;
  return p;
}

export function migrateProjectContent(data){
  if(data.projects.every(p=>p.contentVersion===1))return data;
  const assignments=data.studio?.assignments && {...data.studio.assignments};
  const legacy=withRanahPresentation(data.projects.filter(p=>p.contentVersion!==1));
  const bySlug=new Map(legacy.map(p=>[p.slug,p]));
  return {...data,projects:data.projects.map(p=>upgrade(bySlug.get(p.slug) || p,assignments)),
    ...(assignments && {studio:{...data.studio,assignments}})};
}
