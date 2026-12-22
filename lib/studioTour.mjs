import { rolePresentation } from "./roleProof.mjs";
import { visibleCvs } from "./cv.mjs";
import { notes } from "./studioStyles.mjs";
import { experienceCard, educationCards, skillCards } from "./studioWriting.mjs";
import { profile as originalProfile } from "../data/portfolio.js";
import { featuredProjects } from "./featuredProjects.mjs";
import { projectCategories, projectCover, imageOf } from "./projectModel.mjs";

// id is the physical camera stop. source is the data shown at that stop.
export const builtInMusic=[
  {id:"studio",title:"Jendela Sore",meta:"Lo-fi · 78 BPM",url:"/studio/jendela-sore.mp3"},
  {id:"stay",title:"I Really Want to Stay at Your House",meta:"Rosa Walton",url:"/studio/stay-at-your-house.mp3"},
  {id:"lumiere",title:"Lumière",meta:"Lorien Testard · Alice Duport-Percier",url:"/studio/lumiere.mp3"},
  {id:"sunflower",title:"Sunflower",meta:"Post Malone, Swae Lee",url:"/studio/sunflower.mp3"},
  {id:"barca",title:"Cant del Barça",meta:"FC Barcelona",url:"/studio/cant-del-barca.mp3"},
];

export const stations = {
  home: ["Studio", "Studio", "Studio"],
  monitor: ["Monitor", "Perkenalan", "Introduction"],
  about: ["Kartu identitas", "Tentang saya", "About me"],
  portofolio: ["Laci arsip", "Proyek", "Projects"],
  models: ["Proyektor", "Proyektor", "Projector"],
  laptop: ["Laptop", "Repositori", "Repositories"],
  tablet: ["Tablet", "Galeri desain", "Design gallery"],
  experience: ["Papan catatan", "Pengalaman", "Experience"],
  education: ["Toga dan tugas akhir", "Pendidikan & Prestasi", "Education & awards"],
  skills: ["Server", "Keahlian", "Skills"],
  music: ["Pemutar musik", "Musik", "Music"],
  certifications: ["Rak dokumen", "Sertifikat", "Certificates"],
  cv: ["Printer", "Unduh CV", "Download CV"],
  connect: ["Ponsel", "Kontak", "Contact"],
};
export const stopIds = Object.keys(stations).slice(1);
export const moods={morning:["Pagi","Morning"],golden:["Sore","Golden hour"],rain:["Mendung","Overcast"],midnight:["Tengah malam","Midnight"]};
export const modelNames={Landscape:"Wisata",House:"Rumah",Classroom:"Ruang kelas",MiniStudio:"Studio mini"};
export const skillsByRole={
  programmer:["Pengembangan web, basis data, dan integrasi pembayaran.","Web development, databases and payment integration."],
  "system-analyst":["Analisis kebutuhan dan pemetaan alur data.","Requirements analysis and data flow mapping."],
  "quality-assurance":["Skenario uji dan pemeriksaan alur aplikasi.","Test scenarios and application flow checks."],
  "it-support":["Konfigurasi aplikasi dan penelusuran masalah teknis.","Application setup and technical troubleshooting."],
  "digital-marketing":["Analisis ulasan pelanggan dan pemasaran digital.","Customer review analysis and digital marketing."],
};
export function projectMapping(project,assignments) {
  const stored=assignments?.[project.slug];
  if(stored)return stored;
  const byCategory={"web-development":"programmer","system-analysis":"system-analyst",qa:"quality-assurance",campaign:"digital-marketing"};
  const roles=new Set([project.category,...project.categories || []].filter(c=>Object.hasOwn(byCategory,c)).map(c=>byCategory[c]));
  for(const section of project.sections || [])if(section.focus)roles.add(section.focus);
  return {roles:[...roles]};
}
const mainStops=["monitor","portofolio","experience","skills","education","certifications","cv","connect"];

// Preserve existing studio drafts, including their camera settings, when retiring the tester.
export function migrateStudio(settings) {
  if(!settings?.stops || !Array.isArray(settings.order)) return settings;
  const rename=id=>id==="approach"?"music":id;
  const order=settings.order.map(rename);
  const legacy=settings.order.includes("approach") && order.join()===stopIds.join();
  return {...settings,order:legacy?[...mainStops,...stopIds.filter(id=>!mainStops.includes(id))]:order,
    stops:Object.fromEntries(Object.entries(settings.stops).map(([id,stop])=>[rename(id),
      stop?.source==="approach"?{...stop,source:"music",title:"",title_en:"",text:"",text_en:""}:stop]))};
}

export function studioSettings(input) {
  const settings = migrateStudio(input) || {};
  const ids = [...new Set([...(settings.order || mainStops), ...stopIds])].filter(id => stopIds.includes(id));
  return {
    guidedTour:settings.guidedTour ?? true,automaticLight:settings.automaticLight ?? false,
    light: settings.light ?? "day", brightness: settings.brightness ?? 100,
    mood:settings.mood ?? (settings.light==="night"?"midnight":"golden"), intro:settings.intro ?? true,
    ambience:settings.ambience ?? true, assignments:settings.assignments ?? {},
    available:settings.available ?? false, seo:settings.seo ?? {}, photos:settings.photos ?? [],
    playlist:settings.playlist ?? (settings.track?[settings.track]:[]),
    afterHours:Object.fromEntries(Object.entries(notes).map(([key,entry])=>[key,{...entry,...settings.afterHours?.[key]}])),
    art:settings.art ?? {}, hiddenProps:settings.hiddenProps ?? [], track:settings.track ?? null,
    ...(settings.exchangePhoto && {exchangePhoto:settings.exchangePhoto}),
    ...(settings.travelPhoto && {travelPhoto:settings.travelPhoto}),
    volume: settings.volume ?? 32, audio: settings.audio ?? true, duration: settings.duration ?? 850,
    layer:settings.layer ?? "card", musicVolume:settings.musicVolume ?? 30,
    order: ids, stops: Object.fromEntries(ids.map(id => [id, {
      source:id, visible:true, animation:true, inTour:mainStops.includes(id), side:"auto", zoom:100, angle:0, pitch:0,
      title:"", title_en:"", text:"", text_en:"", ...settings.stops?.[id],
    }])),
  };
}

function projectCard(project,lang) {
  return {
    key: project.slug, project,
    title: project.title,
    text: project.summary,
    meta: [projectCategories[project.category]?.[lang], project.year].filter(Boolean).join(" · "),
    image: imageOf(projectCover(project)),
    tags: project.tags,
  };
}

export function presentationFrames(project){
  return project.media.filter(m=>m.projector!==false && imageOf(m));
}

export function makeDecks(data,lang) {
  const { profile,projects,featuredProjectSlugs,experiences,skillCategories,certifications } = data;
  const en=lang==="en";
  const intro=profile.valueProposition===originalProfile[en?"valueProposition_en":"valueProposition"]
    ? en?"I design and test web applications. At PT Inovindo, I led a team of three interns."
      :"Saya merancang dan menguji aplikasi web. Di PT Inovindo, saya memimpin tim magang tiga orang."
    : profile.valueProposition || profile.about;
  const original=profile.headline===originalProfile[en?"headline_en":"headline"];
  const field=original?(en?"Web Development & Systems Analysis":"Pengembangan Web & Analisis Sistem"):profile.headline;
  const background=profile.introLine ?? (original
    ? en?"I have an applied bachelor’s degree in software engineering. At PT Inovindo I led a team of three building an online learning platform."
      :"Saya lulusan D4 Teknologi Rekayasa Perangkat Lunak. Saat magang di PT Inovindo, saya memimpin tim tiga orang untuk mengembangkan platform kelas daring."
    :"");
  const bio=profile.about===originalProfile[en?"about_en":"about"]
    ? en?"I’m Imam, a software engineering graduate from Politeknik Negeri Padang. I enjoy turning business processes into applications people can use.\n\nDuring my web development internship at PT Inovindo Digital Media, I led a team of three building an online learning platform. I designed the database and integrated Midtrans payments."
      :"Saya Imam, lulusan D4 Teknologi Rekayasa Perangkat Lunak dari Politeknik Negeri Padang. Saya tertarik menerjemahkan proses bisnis menjadi aplikasi yang mudah digunakan.\n\nSaat magang sebagai web developer di PT Inovindo Digital Media, saya memimpin tim tiga orang yang mengembangkan platform kelas daring. Saya merancang basis data dan mengintegrasikan pembayaran melalui Midtrans."
    : profile.about;
  const all=[...new Set([...featuredProjects(projects,featuredProjectSlugs),...projects])].map(p=>projectCard(p,lang));
  const {track,assignments,playlist,stops}=studioSettings(data.studio);
  const mapped=all.map(card=>{
    const entry=projectMapping(card.project,assignments);
    const roles=new Set(entry.roles);
    for(const row of profile.cvRoles || []){
      if(!row.projectOrder)continue;
      if(row.projectOrder.some(id=>String(id)===String(card.project.id)))roles.add(row.id);
      else roles.delete(row.id);
    }
    return {...card,...entry,roles:[...roles]};
  });
  const models=mapped.map(card=>{
    const frames=presentationFrames(card.project);
    return {...card,slides:frames.map(m=>m.type==="image"?m.src:m.poster),captions:frames.map(m=>m.label || m.alt || m.description)};
  });
  const songs=(playlist.length?playlist:track?[track]:[]).filter(s=>s.enabled!==false);
  const visuals=all.filter(c=>c.project.categories.some(k=>["ui-ux","graphic-design","video"].includes(k)));
  const display=visuals.length?visuals:all.filter(c=>c.image);
  const enabled=source=>Object.values(stops).some(s=>s.source===source && s.visible);
  const experience=experiences.map(x=>experienceCard(x,en));
  const cv=visibleCvs(profile).map(row=>({
    focus:row.focus ?? row.id,screen:row.screen,
    key:row.id, role:row.id, title:row.label,...rolePresentation(row,enabled("portofolio")?mapped:[],enabled("experience")?experience:[],enabled("certifications")?certifications:[],en),
    text:row.summary ?? (Object.hasOwn(skillsByRole,row.id) ? skillsByRole[row.id][en?1:0] : undefined),
  }));
  return {
    home:[{title:profile.name,text:profile.headline,meta:profile.location,field,background}],
    monitor:[{title:profile.name,text:intro,detail:bio,meta:field}],
    about:[{title:profile.name,text:bio?.split(/(?<=[.!?])\s+/u,1)[0],detail:bio,meta:profile.location,image:profile.photo,tags:profile.focusAreas}],
    portofolio:mapped,
    models,
    laptop:all.filter(c=>c.project.links.repo || c.project.links.backend).map(c=>({...c,text:(c.project.links.repo || c.project.links.backend).replace(/^https?:\/\/(www\.)?github\.com\//i,""),meta:c.tags?.slice(0,3).join(" · ")})),
    tablet:display.map(c=>({...c,text:projectCover(c.project)?.alt || (en?"Explore the interface.":"Lihat tampilan aplikasi."),meta:en?"Project media":"Media proyek"})),
    experience,
    education:educationCards(data,en),
    skills:skillCards(skillCategories,all,data.techStack,certifications),
    music:process.env.NEXT_PUBLIC_STUDIO_ORIGINAL_AUDIO_ONLY==="1"?[builtInMusic[0]]:[...songs.map(song=>({...song,meta:song.artist || "MP3"})),...builtInMusic],
    certifications:certifications.map(c=>({key:c.id,title:/BNSP.*AI-Based Digital Marketing/.test(c.name)?"AI-Based Digital Marketing":c.name,meta:c.field,text:[c.issuer,c.issuedDate,c.validity].filter(Boolean).join(" · "),image:c.image,certificate:c})),
    cv:cv.map(c=>({...c,meta:[profile.name,"PDF",c.fileInfo].filter(Boolean).join(" · ")})),
    connect:[{title:en?"Let’s work together":"Mari bekerja sama",
      text:data.studio?.available?(en?"I’m open to work. Email me the role and a short introduction to your team.":"Saya terbuka untuk peluang kerja. Kirimkan nama posisi dan gambaran singkat tentang tim Anda."):en?"Have a job opening, a project or a question about my work? Get in touch.":"Punya peluang kerja, proyek, atau pertanyaan tentang karya saya? Silakan hubungi saya.",
      linkedin:data.socialLinks?.find(link=>/linkedin/i.test(link.name))?.href,meta:profile.email}],
  };
}

export function itinerary(settings,decks,lang) {
  const en=lang==="en";
  const stops=[{id:"home",source:"home",title:"Studio",inTour:true,zoom:100,angle:0,pitch:0}];
  for (const id of settings.order) {
    const config=settings.stops[id];
    if(!settings.audio && config.source==="music") continue;
    if (!config.visible || !decks[config.source]?.length) continue;
    stops.push({...config,id,title:(en?config.title_en:config.title) || stations[config.source][en?2:1],
      text:en?config.text_en:config.text});
  }
  return [...stops.filter(stop=>stop.inTour),...stops.filter(stop=>!stop.inTour)];
}
