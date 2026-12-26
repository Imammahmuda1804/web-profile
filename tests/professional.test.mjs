import test from "node:test";
import assert from "node:assert/strict";
import {evidenceTarget,evidenceUrl,nextWork,projectMeta,relatedProjects,sectionOrder,workLine} from "../lib/professional.mjs";
import {newProject,normalizeProjects} from "../lib/projectModel.mjs";
import {validatePortfolio,validateProject} from "../lib/portfolioDocument.mjs";
import {projectBlocks} from "../lib/projectBlocks.mjs";
import {defaultPortfolioData} from "../data/portfolio.js";
import {getLocalizedData} from "../data/translations.js";
import {missingFields} from "../lib/publication.mjs";

const entry={...newProject(902),title:"Contoh",title_en:"Example",summary:"Ringkasan",summary_en:"Overview",
  workType:"Magang",workType_en:"Internship",teamSize:3,year:2026,draft:false,
  caseStudy:{limitations:"Data contoh",limitations_en:"Sample data",team:"Pekerjaan tim",team_en:"Team work"},
  relations:[{source:"experience",id:17,block:"section:check"}],
  sections:[{uid:"intro",kind:"sample",focus:"quality-assurance",title:"Lingkup",summary:"Pengantar"},
    {uid:"check",kind:"details",focus:"quality-assurance",title:"Contoh uji",rows:[{label:"Langkah",value:"Buka"}]}]};
const role={role:"quality-assurance",focus:"quality-assurance",opening:"Pengantar"};
const local=(lang="id",p=entry)=>normalizeProjects(getLocalizedData({projects:[p]},lang).projects,[],lang)[0];

test("Professional cards keep structured bilingual facts, no assumptions about title or slug",()=>{
  assert.equal(projectMeta(local(),"id"),"Magang · 2026 · Tim 3 orang");
  assert.equal(projectMeta(local("en"),"en"),"Internship · 2026 · Team of 3");
  assert.equal(projectMeta({},"en"),"");
  const blocks=projectBlocks(local("en"),{lang:"en"});
  assert.equal(blocks.find(b=>b.key==="limitations").value,"Sample data");
  assert.equal(blocks.find(b=>b.key==="team").value,"Team work");
  assert.equal(workLine(local(),role,"id"),"Ringkasan");
  assert.equal(workLine(local(),{...role,opening:"Unik"},"id"),"Pengantar");
});

test("Professional targets survive reordering and never open hidden or removed sections",()=>{
  const p=local("id",{...entry,sections:entry.sections.toReversed()});
  assert.equal(evidenceTarget(p,role,"id").key,"section:check");
  assert.equal(evidenceTarget(p,{...role,targetBlock:"overview"},"en"),null);
  assert.equal(evidenceTarget(p,{...role,targetBlock:"team"},"id").key,"team");
  const href=evidenceUrl(p,role,"en","section:check");
  assert.equal(href,"/en/projects/project-902?focus=quality-assurance&view=professional#case-section:check");
  assert.equal(relatedProjects([{project:p}],"experience","17",role,"en")[0].href,href);
  assert.deepEqual(relatedProjects([{project:p}],"certificate",17,role,"en"),[]);
  const hidden={...p,blocks:[{key:"section:check",view:"studio"}]};
  assert.equal(evidenceTarget(hidden,{...role,targetBlock:"section:check"},"id"),null);
  for(const key of ["section:missing","section:check"])assert.ok(!evidenceUrl(hidden,role,"en",key).includes("#"));
});

test("New roles can rearrange sections, omitted sections appear once in the default order",()=>{
  assert.deepEqual(sectionOrder({id:"external",readingOrder:["experience","skills"]}),["experience","skills","projects","credentials"]);
  assert.equal(sectionOrder({id:"it-support"})[0],"skills");
  assert.equal(sectionOrder({focus:"digital-marketing"})[0],"credentials");
  assert.equal(sectionOrder({id:"programmer"})[0],"experience");
  const raw=structuredClone(defaultPortfolioData);
  const saved=validatePortfolio(raw);
  assert.ok(saved.success);
  if(raw.profile.cvRoles?.length){
    raw.profile.cvRoles[0].readingOrder=["experience","experience"];
    assert.equal(validatePortfolio(raw).success,false);
  }
});

test("CMS validates link targets, comparison pairs, team counts and image positions",()=>{
  assert.ok(validateProject(entry).success);
  for(const fields of [{teamSize:0},{relations:[{source:"experience",id:1,block:"unknown"}]},
    {media:[{type:"image",src:"",position:[120,0]}]}])assert.equal(validateProject({...entry,...fields}).success,false);
  const media=[{type:"image",src:"/images/a.webp",comparison:"before"}];
  assert.ok(missingFields({...entry,media}).some(t=>t.includes("pasangan")));
  media.push({type:"image",src:"/images/b.webp",comparison:"after"});
  assert.ok(!missingFields({...entry,media}).some(t=>t.includes("pasangan")));
});

test("Recommendation uses role, category and original sequence, excluding the active project",()=>{
  const cards=["qa","other","qa"].map((type,key)=>({key,project:{categories:[type]}}));
  assert.equal(nextWork(cards,cards[0]),cards[2]);
  assert.equal(nextWork(cards,cards[2]),cards[1]);
  assert.equal(nextWork(cards,cards[1]),cards[0]);
  assert.equal(nextWork(cards,cards[0],{examples:[cards[1]]}),cards[1]);
  assert.equal(nextWork([cards[0]],cards[0]),undefined);
});

test("Copying a case leaves incoming links on the original project",()=>{
  const copy=newProject(903,entry);
  assert.deepEqual(copy.relations,[]);
  assert.equal(entry.relations.length,1);
  assert.deepEqual(copy.sections,entry.sections);
});
