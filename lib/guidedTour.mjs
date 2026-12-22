import { roleEvidence } from "./studioEvidence.mjs";

export function timeMood(clock,now=new Date()){
  const hour=clock==="padang"?(now.getUTCHours()+7)%24:now.getHours();
  return hour<6 || hour>=18?"midnight":hour<14?"morning":"golden";
}

export function focusDecks(decks,role){
  if(!role)return decks;
  const priority=new Map(role.examples.map((card,i)=>[card.key,i]));
  const rank=card=>priority.get(card.key) ?? Infinity;
  const sort=cards=>[...cards].sort((a,b)=>rank(a)-rank(b));
  const intro=decks.monitor[0];
  return {...decks,portofolio:sort(decks.portofolio).map(card=>rank(card)===0 && role.projectLine?{...card,meta:role.title,text:role.projectLine}:card),models:sort(decks.models),
    laptop:sort(decks.laptop),tablet:sort(decks.tablet),
    monitor:[{...intro,meta:role.title,text:role.opening || role.text || intro.text}]};
}

export function focusQuery(sample,role){
  const params=new URLSearchParams();
  if(sample)params.set("layer","hybrid");
  if(role)params.set("focus",role.role);
  return params.size?"?"+params:"";
}

export function focusIndexFor(source,decks,role){
  if(!role)return 0;
  if(source==="cv")return Math.max(0,decks.cv.indexOf(role));
  if(!["skills","experience","certifications"].includes(source))return 0;
  const card=roleEvidence(role,decks).find(link=>link.source===source)?.card;
  return card?Math.max(0,decks[source].indexOf(card)):0;
}

// Reserve travel time inside the one-minute budget. Preserve a minimum
// reading interval at every stop, even with the slowest camera preference.
export function scheduleTour(steps,travel,settings) {
  const journeys=steps.map(s=>s.source==="home" || settings.stops[s.id]?.animation===false ? 0 : travel);
  const total=steps.reduce((sum,s,i)=>sum+s.ms+journeys[i],0);
  // Allow half a second for the initial mount and final frame to paint.
  const excess=Math.max(0,total-59500);
  const spare=steps.reduce((sum,s)=>sum+Math.max(0,s.ms-3500),0);
  let cumulative=0;
  return steps.map((s,i)=>{
    const before=cumulative;
    cumulative+=Math.max(0,s.ms-3500);
    const cut=spare?Math.round(excess*cumulative/spare)-Math.round(excess*before/spare):0;
    return {...s,ms:s.ms-cut,travel:journeys[i]};
  });
}

export function guidedStops(stops,decks,role){
  const steps=[];
  for(const [source,seconds] of [["home",5],["monitor",7],["portofolio",8],["models",7],["experience",10],
    ["skills",4],["certifications",4],["cv",7],["connect",8]]){
    const target=stops.find(s=>s.source===source && (s.inTour || source==="models"));
    if(!target)continue;
    let index=focusIndexFor(source,decks,role);
    if(source==="models"){
      const project=steps.find(step=>step.source==="portofolio");
      if(!project)continue;
      index=decks.models.findIndex(row=>row.key===decks.portofolio[project.index].key && row.slides.length);
      if(index<0)continue;
    }
    steps.push({source,id:target.id,ms:seconds*1000,index:Math.max(0,index),title:target.title});
  }
  // A directly related credential can be the best starting point for a role.
  if(role?.lead || role?.credential>=0){
    const cert=steps.findIndex(s=>s.source===(role.lead?.split(":")[0] || "certifications"));
    const project=steps.findIndex(s=>s.source==="portofolio");
    if(project>=0 && cert>project)steps.splice(project,0,...steps.splice(cert,1));
  }
  return steps;
}
