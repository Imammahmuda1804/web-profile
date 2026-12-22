import { roleEvidence } from "./studioEvidence.mjs";

export function padangMood(now=new Date()){
  const hour=(now.getUTCHours()+7)%24;
  return hour<6 || hour>=18?"midnight":hour<14?"morning":"golden";
}

export function focusDecks(decks,role){
  if(!role)return decks;
  const priority=new Set(role.examples.map(card=>card.key));
  const sort=cards=>[...cards].sort((a,b)=>Number(priority.has(b.key))-Number(priority.has(a.key)));
  const intro=decks.monitor[0];
  return {...decks,portofolio:sort(decks.portofolio),models:sort(decks.models),
    laptop:sort(decks.laptop),tablet:sort(decks.tablet),
    monitor:[{...intro,meta:role.title,text:role.text || intro.text}]};
}

export function guidedStops(stops,decks,role){
  const evidence=role?roleEvidence(role,decks):[];
  const steps=[];
  for(const [source,seconds] of [["home",5],["monitor",7],["portofolio",8],["models",7],["experience",10],
    ["skills",4],["certifications",4],["cv",7],["connect",8]]){
    const target=stops.find(s=>s.source===source && (s.inTour || source==="models"));
    if(!target)continue;
    const card=source==="cv"?role:evidence.find(link=>link.source===source)?.card;
    let index=card?decks[source].findIndex(row=>row.key===card.key):0;
    if(source==="models"){
      const project=steps.find(step=>step.source==="portofolio");
      if(!project)continue;
      index=decks.models.findIndex(row=>row.key===decks.portofolio[project.index].key && row.slides.length);
      if(index<0)continue;
    }
    steps.push({source,id:target.id,ms:seconds*1000,index:Math.max(0,index),title:target.title});
  }
  return steps;
}
