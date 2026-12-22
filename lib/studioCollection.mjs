import { isPortfolioImage } from "./portfolioImages.mjs";

// Keys match the named, independently selectable meshes in the studio export.
// Each camera looks at x,y,z and frames height, width, yaw, pitch.
export const collection={
  Earth42:["Laba-laba Earth-42","Earth-42 spider",[-.696,2.797,-.541,.402,.38,.19,.044]],
  SpiderBot:["Laba-laba mekanis","Mechanical spider",[-2.54,3.74,-1.93,.48,.65,.16,.28]],
  Manga:["Attack on Titan","Attack on Titan",[-2.019,3.828,-1.75,.604,.45,.045,.05]],
  Manga1:["Frieren","Frieren",[-1.606,3.828,-1.75,.604,.45,.045,.05]],
  Manga2:["Steins;Gate","Steins;Gate",[-1.193,3.828,-1.75,.604,.45,.045,.05]],
  Manga3:["Oregairu","Oregairu",[-.780,3.828,-1.75,.604,.45,.045,.05]],
  Photo:["Kamera 35 mm","35 mm camera",[-.213,3.77,-1.84,.56,.85,.24,.18]],
  Clock:["Jam Nixie","Nixie clock",[2.545,3.822,-2.046,.56,1.32,.08,.115]],
  CityPrint:["Jaring di New York","New York web",[-2.464,2.587,-2.1665,1.02,.65,.04,.04]],
  Decal:["Stiker laptop","Laptop decal",[-1.626,1.6622,-.308,.2,.235,.14,1.29]],
  Launcher:["Pelontar jaring","Web launcher",[-1.238,1.696,-.926,.323,.435,.15,.998]],
  Bugle:["Daily Bugle","Daily Bugle",[2.43,2.667,.007,.79,1.04,.012,1.34]],
  Mask:["Topeng jaring","Web mask",[2.21,2.557,-.904,.53,.493,-.105,1.061]],
  Watch:["Jam multiverse","Multiverse watch",[2.674,2.677,-.88,.485,.532,.087,1.028]],
  Jersey:["Jersey Messi 10","Messi's No. 10 shirt",[.18,1.55,1.902,1.15,1.54,.13,.13]],
  Scarf:["Syal Barça","Barça scarf",[-2.45,3.2,1.379,1.69,.69,1.29,.055]],
  Football:["Bola sepak","Football",[1.167,.34,1.12,.71,.87,.14,.42]],
  GoldenBall:["Ballon d’Or","Ballon d’Or",[-1.838,3.229,-1.944,.376,.361,.135,.065]],
  CampTicket:["Tiket Camp Nou","Camp Nou ticket",[.924,2.622,-2.052,.34,.48,.06,.07]],
  AfterHours:["After Hours","After Hours",[-1.435,3.218,-1.902,.393,.32,.08,.08]],
  Coffee:["Kopi di meja","Desk coffee",[-2.605,1.709,-.493,.44,.48,-.19,.81]],
  Crest:["Stiker blaugrana","Blaugrana sticker",[2.687,1.25,1.87,.226,.29,.12,.12]],
  Sneakers:["Sepatu high-top","High-top sneakers",[.385,.23,-.34,.54,1.01,.38,.32]],
};
export const printKeys=["Manga","Manga1","Manga2","Manga3","CityPrint","Decal"];
// Older drafts stored two optional photos on the studio, separate from their entries.
const legacyPhotos = [
  ["travelPhoto", /inovindo/i, "/studio/internship.svg"],
  ["exchangePhoto", /padjadjaran|\bpmm\b|pertukaran mahasiswa|student exchange/i, "/studio/exchange.svg"],
];
export function migrateExperiencePhotos(portfolio) {
  const experiences = [...(portfolio.experiences || [])];
  const studio = { ...portfolio.studio };
  for (const [field, match, illustration] of legacyPhotos) {
    const index = experiences.findIndex(row =>
      [row.title, row.subtitle, row.title_en, row.subtitle_en].some(value => match.test(value)));
    // An explicit empty image means the editor removed it. Keep unmatched uploads in the album.
    if (index < 0 || experiences[index].image !== undefined) continue;
    experiences[index] = { ...experiences[index], image: studio[field] || illustration };
    delete studio[field];
  }
  return { ...portfolio, experiences, ...(portfolio.studio && { studio }) };
}
export function isIllustration(src) {
  return legacyPhotos.some(([, , art]) => art === src);
}
export function albumEntry(photo) {
  return typeof photo==="string"?{src:photo}:photo;
}
export function studioImages(studio) {
  return [...(studio?.photos||[]).map(p=>albumEntry(p).src),...Object.values(studio?.art||{}),studio?.travelPhoto,studio?.exchangePhoto];
}
export function albumPhotos(settings,portrait,experience=[]) {
  const entries=settings.photos.map(albumEntry).filter(p=>p.src);
  [settings.travelPhoto,settings.exchangePhoto,...experience.map(e=>e.image).filter(src=>!isIllustration(src))].forEach(src=>{
    if(src && !entries.some(p=>p.src===src)) entries.push({src});
  });
  if(!entries.length && portrait)entries.push({src:portrait,portrait:true});
  return entries;
}
export function photoStyle(photo){
  const origin=(photo.focusX??50)+"% "+(photo.focusY??50)+"%";
  return {objectPosition:origin,transformOrigin:origin,transform:"scale("+(photo.zoom??100)/100+")"};
}
export const boardLimit = 5;

// Positions use the cork board's local coordinates. The two tickets occupy the lower edge.
function boardLayout(count) {
  function row(n, y, gap, scale) {
    return Array.from({length:n}, (_,i) => ({
      x: 1.57 + (i - (n - 1) / 2) * gap, y, scale,
    }));
  }
  switch (count) {
    case 1: return row(1, 3.065, 0, 1.39);
    case 2: return row(2, 3.075, .76, 1.26);
    case 3: return row(3, 3.07, .562, 1.03);
    case 4: return [...row(2, 3.215, .6, .78), ...row(2, 2.807, .64, .78)];
    case 5: return [...row(3, 3.215, .43, .78), ...row(2, 2.807, .58, .78)];
    default: return [];
  }
}

export function boardPhotos(experience) {
  const photos = [];
  for (const [index, entry] of experience.entries()) {
    if (!isPortfolioImage(entry.image)) continue;
    photos.push({ index, src: entry.image, caption: entry.title || "…" });
    if (photos.length === boardLimit) break;
  }
  const layout = boardLayout(photos.length);
  const angles = photos.length === 5 ? [3, -2, 3, 2, -4] : [-4, 3, -3, 2];
  return photos.map((photo, i) => ({
    ...photo, ...layout[i], tilt: angles[i],
  }));
}

export function shelfLayout(hidden){
  const books=printKeys.slice(0,4).filter(key=>!hidden.includes(key));
  return Object.fromEntries(books.map((key,i)=>[key,-1.3995+(i-(books.length-1)/2)*.413]));
}

function dateKey(value){
  const text=String(value||"").toLowerCase();
  const year=text.match(/(?:19|20)\d{2}/g)?.at(-1);
  if(!year)return 0;
  const months=["jan","feb","mar","apr","ma[yi]","jun","jul","agu|aug","sep","okt|oct","nov","des|dec"];
  const month=months.findIndex(m=>new RegExp("\\b(?:"+m+")").test(text))+1;
  const day=Number(text.match(/^\d{1,2}\b/)?.[0]||0);
  return Number(year)*10000+month*100+day;
}

// Each story points to the displayed deck, including any CMS remapping.
export function frontPage(decks,stops,portfolio){
  const sections=[
    ["portofolio",c=>c.project.year],
    ["certifications",c=>c.certificate.issuedDate],
    ["education",c=>portfolio.achievements.find(a=>a.id===c.key && a.title===c.title)?.period],
  ];
  return sections.flatMap(([source,getDate])=>{
    const stop=stops.find(s=>s.source===source);
    if(!stop)return [];
    return decks[source].map((card,index)=>({card,index,date:getDate(card),source,id:stop.id,label:stop.title}))
      .filter(row=>source!=="education" || row.date!=null)
      .sort((a,b)=>dateKey(b.date)-dateKey(a.date)).slice(0,1);
  }).sort((a,b)=>dateKey(b.date)-dateKey(a.date));
}
