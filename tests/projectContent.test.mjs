import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { publishedLinks } from "../lib/linkReport.mjs";
import { defaultPortfolioData } from "../data/portfolio.js";
import { getLocalizedData } from "../data/translations.js";
import { mergePortfolio,validatePortfolio } from "../lib/portfolioSchema.mjs";
import { newProject, normalizeProjects } from "../lib/projectModel.mjs";
import { makeDecks } from "../lib/studioTour.mjs";
import { projectProof } from "../lib/roleProof.mjs";
import { workSample } from "../lib/studioEvidence.mjs";
import { projectSlug,resolvePublicProject } from "../lib/portfolioRoutes.mjs";
import { separateDrafts,includeDrafts,missingFields } from "../lib/publication.mjs";

function save(data){
  const result=validatePortfolio(data);
  assert.equal(result.success,true,JSON.stringify(result.error?.issues.slice(0,2)));
  const {published,privateData}=separateDrafts(result.data);
  const reloaded=JSON.parse(JSON.stringify(includeDrafts(published,privateData)));
  const read=validatePortfolio(mergePortfolio(defaultPortfolioData,reloaded));
  assert.equal(read.success,true);
  return read.data;
}

function decks(data,lang){
  const local=getLocalizedData(data,lang);
  local.projects=normalizeProjects(local.projects,local.featuredProjectSlugs,lang);
  return makeDecks(local,lang);
}

test("A copied case has the same editable content, media and samples under a different address",()=>{
  const initial=save(defaultPortfolioData);
  const original=initial.projects.find(p=>projectSlug(p)==="ranah-insight");
  const copy=newProject("copy",original);
  assert.equal(copy.draft,true);
  assert.deepEqual(copy.aliases,[]);
  assert.equal(projectSlug(copy),"project-copy");
  copy.publicSlug="other-project";
  const data={...initial,projects:[copy,...initial.projects]};
  assert.equal(resolvePublicProject(separateDrafts(data).published.projects,"other-project"),undefined);
  copy.draft=false;
  const stored=save(data);
  for(const lang of ["id","en"]){
    const d=decks(stored,lang);
    const first=d.models.find(c=>c.key===original.slug);
    const second=d.models.find(c=>c.key===copy.slug);
    assert.ok(second.project.sections.length && second.project.media.some(m=>m.demo));
    for(const key of ["sections","media","metrics","caseStudy","attachments"])assert.deepEqual(second.project[key],first.project[key]);
    for(const key of ["slides","captions","image"])assert.deepEqual(second[key],first[key]);
    assert.deepEqual(workSample(second.project,"quality-assurance"),workSample(first.project,"quality-assurance"));
  }
  copy.sections[0].title="Changed";
  assert.notEqual(original.sections[0].title,"Changed");
});

test("Renaming or clearing a migrated record is permanent, even when its ID matches a bundled example",()=>{
  const data=save(defaultPortfolioData);
  const p=data.projects.find(p=>projectSlug(p)==="ranah-insight");
  const slug=projectSlug(p);
  Object.assign(p,{title:"Arsip baru",title_en:"New archive",summary:"",summary_en:"",description:"",description_en:"",
    caseStudy:null,sections:[],metrics:[],media:[],attachments:[],links:{demo:"https://ranahinsight.web.id"}});
  const next=save(data);
  assert.deepEqual(save(next).projects,next.projects);
  for(const lang of ["id","en"]){
    const row=decks(next,lang).models.find(m=>m.key===p.slug);
    assert.equal(projectSlug(row.project),slug);
    assert.equal(row.title,lang==="en"?"New archive":"Arsip baru");
    assert.equal(row.text,"");
    assert.equal(row.image,undefined);
    assert.equal(row.project.caseStudy,null);
    assert.deepEqual(row.slides,[]);
    assert.deepEqual(row.project.sections,[]);
    assert.deepEqual(row.project.metrics,[]);
  }
});

test("A new record controls screen order, projector, cover, evidence and translations without a special slug",()=>{
  const p={...newProject("festival"),title:"Festival",draft:false,summary:"Tiket",summary_en:"Tickets",
    links:{demo:"https://ranahinsight.web.id",repo:"https://github.com/Imammahmuda1804/web-profile"},
    media:[{type:"image",src:"/one.jpg",demo:true,highlight:[1,2,35,40],projector:false},
      {type:"image",src:"/two.jpg",src_en:"/two-en.jpg",gallery:false,cover:true,label:"Jadwal",label_en:"Schedule"},
      {type:"video",src:"/guide.webm",poster:"/guide.jpg",alt:"Panduan",alt_en:"Guide"}],
    sections:[{kind:"sample",title:"Pengujian",title_en:"Testing",focus:"quality-assurance",preferred:true,
      summary:"Hasil uji",summary_en:"Test results",rows:[{label:"Lulus",label_en:"Passed",value:"12"}]}],
    metrics:[{label:"Pesanan",label_en:"Orders",value:"19"}]};
  const base=save(defaultPortfolioData);
  const stored=save({...base,projects:[p,...base.projects]});
  for(const lang of ["id","en"]){
    const en=lang==="en";
    const row=decks(stored,lang).models.find(m=>m.key===p.slug);
    assert.equal(row.title,"Festival");
    assert.equal(row.text,en?"Tickets":"Tiket");
    assert.equal(row.image,en?"/two-en.jpg":"/two.jpg");
    assert.deepEqual(row.slides,[row.image,"/guide.jpg"]);
    assert.deepEqual(row.captions,en?["Schedule","Guide"]:["Jadwal","Panduan"]);
    assert.equal(row.project.media.length,3);
    assert.deepEqual(row.project.media.filter(m=>m.demo).map(m=>m.src),["/one.jpg"]);
    assert.equal(row.project.metrics[0].value,19);
    assert.ok(row.roles.includes("quality-assurance"));
    assert.equal(projectProof(row.project,"quality-assurance",en),en?"Test results":"Hasil uji");
    assert.deepEqual(workSample(row.project,"quality-assurance").rows,[[en?"Passed":"Lulus","12"]]);
  }
});

test("Both repository examples keep their distinct links, screenshots and bilingual project evidence after CMS saves",async()=>{
  const stored=save(defaultPortfolioData);
  const [lms,kpr]=["lms-pt-inovindo","kpr-housing-platform"].map(slug=>stored.projects.find(p=>p.slug===slug));
  assert.ok(lms && kpr);
  const links=publishedLinks({...stored,projects:[lms,kpr]}).map(r=>r.url);
  assert.ok(links.includes(lms.links.backend) && links.includes(lms.links.repo) && links.includes(kpr.links.repo));
  assert.deepEqual(missingFields(lms),[]);
  assert.deepEqual(missingFields(kpr),[]);
  for(const lang of ["id","en"]){
    const d=decks(stored,lang);
    for(const p of [lms,kpr]){
      const model=d.models.find(m=>m.key===p.slug);
      assert.equal(model.slides.length,p===lms?3:4);
      const covers=model.project.media.filter(item=>item.cover);
      assert.equal(covers.length,1);
      assert.equal(model.image,covers[0].src);
      assert.ok(covers[0].alt && !model.slides.includes(model.image));
      const screens=model.project.media.filter(item=>item.demo);
      assert.ok(screens.every(item=>item.description && item.alt && item.highlight));
      assert.deepEqual(model.slides,screens.map(item=>item.src));
      assert.equal(model.project.sections[0].rows.length,3);
      for(const src of [model.image,...model.slides])assert.equal((await readFile("public"+src)).toString("ascii",8,12),"WEBP");
    }
  }
  lms.links.backend="";
  lms.media=[];
  const latest=save(stored).projects.find(p=>p.slug===lms.slug);
  assert.equal(latest.links.backend,"");
  assert.deepEqual(latest.media,[]);
});

test("Invalid highlights, image paths, section types and focus values never pass publication validation",()=>{
  const base=save(defaultPortfolioData);
  const p=base.projects[0];
  for(const item of [{type:"image",src:"/one.jpg",highlight:[0,10,100,91]},
    {type:"image",src:"/one.jpg",src_en:"javascript:void(0)"},{type:"image",src:"/one.jpg",shareImage:"//invalid.org/photo.png"}]){
    p.media=[item];
    assert.equal(validatePortfolio(base).success,false);
  }
  p.media=[];
  for(const section of [{kind:"details",image_en:"/../image.jpg"},{kind:"invalid"},{kind:"flow",focus:"unknown"}]){
    p.sections=[section];
    assert.equal(validatePortfolio(base).success,false);
  }
  p.sections=[{kind:"flow",title:"Step",rows:[{label:"Nama"}]}];
  assert.ok(missingFields(p).includes("judul dan isi bagian"));
  assert.ok(missingFields(p).includes("terjemahan Inggris"));
});
