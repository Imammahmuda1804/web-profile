import test from "node:test";
import assert from "node:assert/strict";
import { defaultPortfolioData } from "../data/portfolio.js";
import { getLocalizedData } from "../data/translations.js";
import { validatePortfolio,validateProject } from "../lib/portfolioDocument.mjs";
import { newProject,normalizeProjects } from "../lib/projectModel.mjs";
import { projectProof } from "../lib/roleProof.mjs";
import { projectBlocks } from "../lib/projectBlocks.mjs";
import { separateDrafts,includeDrafts } from "../lib/publication.mjs";

function record(patch={}){
  return {...newProject(209),draft:false,title:"Arsip",summary:"Catatan kurasi",...patch};
}
function plan(input,options={}){
  const lang=options.lang || "id";
  const localized=getLocalizedData({projects:[input]},lang);
  return projectBlocks(normalizeProjects(localized.projects,[],lang)[0],options);
}
const keys=rows=>rows.map(b=>b.key);

test("A text-only project has no empty panels or duplicate summary",()=>{
  assert.deepEqual(plan(record({description:"Catatan kurasi",tags:[""],caseStudy:{result:" ",process:"Catatan kurasi"}})),[]);
  const p=record({caseStudy:{context:"Pilih karya"},blocks:[{key:"timeline"},{key:"media"}]});
  assert.deepEqual(keys(plan(p)),["context"]);
  assert.equal(plan(p)[0].inline,true);
});

test("A new category respects the editor's order, language, visibility and opening states",()=>{
  const p=record({category:"exhibition",tags:["Kamera"],caseStudy:{result:"Album",role:"Kurator"},
    sections:[{uid:"a",kind:"details",title:"Metode",body:"Studi",title_en:"Method",body_en:"Study"}],
    blocks:[{key:"tools",title:"Alat",title_en:"Equipment",mode:"closed"},
      {key:"section:a",mode:"open",view:"studio"},{key:"result",view:"professional"},{key:"contribution",view:"hidden"}]});
  assert.ok(validateProject(p).success);
  const pro=plan(p,{lang:"en"});
  assert.deepEqual(keys(pro),["tools","result"]);
  assert.equal(pro[0].title,"Equipment");
  assert.ok(!pro[0].open && !pro[0].inline);
  const studio=plan(p,{lang:"en",view:"studio"});
  assert.deepEqual(keys(studio),["tools","section:a"]);
  assert.equal(studio[1].title,"Method");
  assert.ok(studio[1].open);
});

test("Custom CV priorities work on unrelated projects and survive drafts and duplication",()=>{
  const p=record({draft:true,category:"3d-modeling",caseStudy:{result:"Render"},
    sections:[{uid:"build",title:"Model",kind:"details",body:"UV",focus:"artist"}],
    blocks:[{key:"result"},{key:"section:build",roles:["artist"]}]});
  const raw={...defaultPortfolioData,projects:[p],featuredProjectSlugs:[],
    profile:{...defaultPortfolioData.profile,cvRoles:[{id:"artist",label:"3D Artist",path:"",available:false}]}};
  const saved=validatePortfolio(JSON.parse(JSON.stringify(raw)));
  assert.ok(saved.success,JSON.stringify(saved.error?.issues));
  const {published,privateData}=separateDrafts(saved.data);
  assert.equal(published.projects.length,0);
  const copy=newProject(210,includeDrafts(published,privateData).projects[0]);
  assert.deepEqual(keys(plan(copy)),["result","section:build"]);
  for(const view of ["studio","professional"]){
    const first=plan(copy,{view,role:"artist"})[0];
    assert.equal(first.key,"section:build");
    assert.ok(first.primary && first.inline);
  }
});

test("An incomplete earlier section cannot inherit another block's settings",()=>{
  const p=record({sections:[{title:"",kind:"details"},{kind:"flow",title:"Etape",rows:[{label:"A",value:"B"}]}],
    blocks:[{key:"section:0",view:"hidden"},{key:"section:1",mode:"open"}]});
  assert.deepEqual(keys(plan(p)),["section:1"]);
  assert.ok(plan(p)[0].open);
});

test("Gallery adapts to an image, a video, only Figma, and hidden projector assets",()=>{
  const p=record({media:[{type:"image",src:"/one.jpg",gallery:false},{type:"video",src:"/clip.webm"},
    {type:"image",demo:true,src:"/slide.jpg",gallery:false}]});
  assert.deepEqual(plan(p)[0].value.map(m=>m.src),["/slide.jpg","/clip.webm"]);
  assert.deepEqual(keys(plan(record({links:{figmaEmbed:"https://embed.figma.com/design/A3/demo"}}))),["media"]);
  assert.deepEqual(keys(plan({...p,blocks:[{key:"media",view:"hidden"}]})),[]);
});

test("Explicit priorities supersede defaults and cannot unhide blocks",()=>{
  const p=record({caseStudy:{role:"Test",testing:"Audit"},tags:["A"],blocks:[{key:"tools",roles:["quality-assurance"]}]});
  const focus="quality-assurance";
  assert.equal(plan(p,{focus})[0].key,"tools");
  p.blocks[0].view="hidden";
  assert.equal(plan(p,{focus})[0].key,"testing");
  p.blocks.push({key:"testing",roles:[]});
  assert.equal(plan(p,{focus}).some(b=>b.primary),false);
});

test("View-specific evidence stays out of other summaries and honors the edited order",()=>{
  const p=record({sections:["A","B","C"].map(summary=>({kind:"sample",summary,focus:"programmer"})),
    blocks:[{key:"section:2",view:"hidden"},{key:"section:1",view:"studio"}]});
  assert.equal(projectProof(p,"programmer",false,"studio"),"B");
  assert.equal(projectProof(p,"programmer",false,"professional"),"A");
});

test("Validation rejects forged, repeated and malformed block definitions",()=>{
  for(const blocks of [[{key:"unknown"}],[{key:"tools"},{key:"tools"}],[{key:"design",view:"x"}],[{key:"files",mode:"x"}],[{key:"media",roles:[false]}]]){
    assert.equal(validateProject(record({blocks})).success,false);
  }
});
