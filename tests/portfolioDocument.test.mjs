import test from "node:test";
import assert from "node:assert/strict";
import { defaultPortfolioData } from "../data/portfolio.js";
import { getLocalizedData } from "../data/translations.js";
import { validatePortfolio } from "../lib/portfolioDocument.mjs";
import { normalizeProjects, newProject, timelineRows } from "../lib/projectModel.mjs";
import { readingView } from "../lib/readingView.mjs";
import { makeDecks } from "../lib/studioTour.mjs";
import { missingFields, separateDrafts, includeDrafts } from "../lib/publication.mjs";

const record={
  ...newProject(74),draft:false,publicSlug:"custom",title:"Contoh",title_en:"Sample",
  summary:"Pengantar",summary_en:"Introduction",role:"Peran",role_en:"Role",
  processSteps:"Riset\nBuat\nUji", processSteps_en:"Research\n\nTest",
  caseStudy:{result:"Selesai",result_en:"Done",diagrams:[
    {type:"sequence",label:"Urutan",label_en:"Sequence",edges:[
      {from:"Web",to:"DB",message:"Baca",message_en:"Read"},{from:"DB",to:"Web",reply:true,message:"Hasil",message_en:"Result"}]},
    {type:"erd",label:"Relasi",label_en:"Relation",edges:[
      {from:"t1",to:"t2",cardinality:"1:N",message:"id → tid",message_en:"id → tid"}]},
  ]},
};
function saved(project){
  const raw={...defaultPortfolioData,projects:[structuredClone(project)],featuredProjectSlugs:[]};
  const parsed=validatePortfolio(raw);
  assert.ok(parsed.success,JSON.stringify(parsed.error?.issues));
  return JSON.parse(JSON.stringify(parsed.data));
}

test("Professional and studio views read identical bilingual steps and diagrams from a new record",()=>{
  for(const lang of ["id","en"]){
    const data=saved(record);
    const local=getLocalizedData(data,lang);
    local.projects=normalizeProjects(local.projects,[],lang);
    const studio=makeDecks(local,lang).portofolio[0].project;
    const page=readingView(data,lang,null,"custom").current.project;
    assert.deepEqual(page,studio);
    assert.deepEqual(page.processSteps,lang==="en"?["Research","Buat","Test"]:["Riset","Buat","Uji"]);
    assert.equal(page.caseStudy.diagrams[0].edges[0].message,lang==="en"?"Read":"Baca");
    assert.equal(page.caseStudy.diagrams[1].edges[0].cardinality,"1:N");
    assert.equal(page.caseStudy.diagrams[0].edges[1].reply,true);
  }
});

test("Original diagrams need no fabricated messages and share a fallback image across languages",()=>{
  const diagram={type:"image",label:"Arsitektur jaringan",label_en:"Network architecture",
    image:"/projects/nodes.png",source:"Gambar 2",source_en:"Figure 2"};
  const data=saved({...record,processSteps_en:"Research\nBuild\nTest",caseStudy:{...record.caseStudy,diagrams:[diagram]}});
  const project=data.projects[0];
  assert.ok(!missingFields(project).includes("isi diagram"));
  assert.ok(!missingFields(project).includes("terjemahan Inggris"));
  for(const image_en of ["","/projects/nodes-en.png"]){
    project.caseStudy.diagrams[0].image_en=image_en;
    const local=getLocalizedData(data,"en");
    local.projects=normalizeProjects(local.projects,[],"en");
    const studio=makeDecks(local,"en").portofolio[0].project;
    const page=readingView(data,"en",null,"custom").current.project;
    assert.deepEqual(page.caseStudy.diagrams,studio.caseStudy.diagrams);
    assert.equal(page.caseStudy.diagrams[0].image,image_en || diagram.image);
    assert.equal(page.caseStudy.diagrams[0].source,"Figure 2");
    assert.equal(readingView(data,"id").work[0].project.caseStudy.diagrams[0].image,diagram.image);
  }
});

test("Missing or invalid diagram files cannot masquerade as complete originals",()=>{
  const data=saved(record);
  const diagram=data.projects[0].caseStudy.diagrams[0];
  diagram.type="image";
  assert.ok(missingFields(data.projects[0]).includes("isi diagram"));
  for(const key of ["image","image_en"]){
    diagram[key]="https://unknown.example/diagram.png";
    assert.equal(validatePortfolio(data).success,false);
    delete diagram[key];
  }
});

test("An empty record at an old address cannot acquire seed copy, proof or screenshots",()=>{
  for(const slug of ["project-1789027087178","tourism-bi-platform","kpr-housing-platform","lms-pt-inovindo"]){
    const raw={slug,id:1,images:[],title:"Edited",processSteps:"",caseStudy:{diagrams:[]}};
    const data=saved(raw);
    const item=readingView(data,"id").work[0].project;
    assert.deepEqual(item.processSteps,[]);
    assert.deepEqual(item.caseStudy.diagrams,[]);
    for(const key of ["sections","attachments","metrics","media"])assert.deepEqual(item[key],[]);
    assert.equal(item.title,raw.title);
    assert.equal(item.caseStudy.result,undefined);
    assert.deepEqual(data.featuredProjectSlugs,[]);
  }
});

test("Removing a diagram and reordering stages persists, including in a private draft",()=>{
  const steps=timelineRows(record).reverse();
  const edited={...record,draft:true,processSteps:steps.map(s=>s.id).join("\n"),
    processSteps_en:steps.map(s=>s.en).join("\n"),caseStudy:{...record.caseStudy,diagrams:[]}};
  const data=saved(edited);
  const {published,privateData}=separateDrafts(data);
  assert.deepEqual(published.projects,[]);
  const restored=includeDrafts(published,privateData).projects[0];
  assert.deepEqual(restored.caseStudy.diagrams,[]);
  assert.deepEqual(timelineRows(restored),steps);
  assert.deepEqual(normalizeProjects([restored],[],"en")[0].processSteps,["Test","Buat","Research"]);
});

test("The CMS catches broken diagram links and untranslated messages",()=>{
  const data=saved(record);
  const p=data.projects[0],edge=p.caseStudy.diagrams[0].edges[0];
  assert.ok(missingFields(p).includes("terjemahan Inggris"));
  p.processSteps_en="Research\nBuild\nTest";
  assert.ok(!missingFields(p).includes("terjemahan Inggris"));
  edge.message_en="";
  assert.ok(missingFields(p).includes("terjemahan Inggris"));
  edge.to=" ";
  assert.equal(validatePortfolio(data).success,false);
  edge.to="DB";
  edge.cardinality="invalid";
  assert.equal(validatePortfolio(data).success,false);
});

test("Changing profile and internship copy in storage takes effect without a name-based rewrite",()=>{
  const data=saved(record);
  data.profile.headline="Judul pribadi";
  data.profile.introLine="Perkenalan terbaru";
  data.experiences=[{id:7,title:"Mahasiswa Intern",subtitle:"PT Inovindo",description:"Mengembangkan Learning Management System versi khusus",contribution:"Uji saya"}];
  const {decks}=readingView(data,"id");
  assert.equal(decks.home[0].field,data.profile.headline);
  assert.equal(decks.home[0].background,data.profile.introLine);
  assert.equal(decks.experience[0].text,data.experiences[0].description);
  assert.equal(decks.experience[0].contribution,"Uji saya");
});
