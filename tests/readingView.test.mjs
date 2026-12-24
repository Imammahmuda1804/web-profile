import test from "node:test";
import assert from "node:assert/strict";
import { defaultPortfolioData } from "../data/portfolio.js";
import { validatePortfolio } from "../lib/portfolioSchema.mjs";
import { portfolioView, professionalUrl, studioUrl, projectSlug } from "../lib/portfolioRoutes.mjs";
import { readingView } from "../lib/readingView.mjs";

test("New visits choose a view, existing direct links retain their destination",()=>{
  assert.equal(portfolioView(),"choose");
  assert.equal(portfolioView("unknown"),"choose");
  for(const args of [["studio"],["still"],[undefined,"lms-pt-inovindo"],[undefined,null,"programmer"],[undefined,null,null,"hybrid"]]){
    assert.equal(portfolioView(...args),"studio");
  }
  for(const mode of ["professional","summary"]){
    assert.equal(portfolioView(mode,"lms-pt-inovindo","programmer"),mode);
  }
});

test("Switching language and view retains a custom role, project and still mode",()=>{
  assert.equal(professionalUrl("id"),"/?view=professional");
  assert.equal(studioUrl("en"),"/en?view=studio");
  assert.equal(studioUrl("id","IT & QA",{still:true,hybrid:true}),"/?view=still&layer=hybrid&focus=IT%20%26%20QA");
  assert.equal(professionalUrl("en","IT & QA",{publicSlug:"case",slug:"old"}),"/en/projects/case?focus=IT%20%26%20QA&view=professional");
  assert.equal(professionalUrl("id",null,{slug:"demo"}),"/projects/demo?view=professional");
});

test("Reading views use CMS evidence, focus ordering and hidden sections in both languages",()=>{
  const data=validatePortfolio(defaultPortfolioData).data;
  const entry=data.projects.find(p=>p.slug==="lms-pt-inovindo");
  const role=data.profile.cvRoles.find(r=>r.id==="programmer");
  role.projectOrder=[entry.id];
  role.opening="Profil khusus";
  role.opening_en="Custom profile";
  for(const lang of ["id","en"]){
    const view=readingView(data,lang,"programmer",projectSlug(entry));
    assert.equal(view.role.opening,lang==="en"?"Custom profile":"Profil khusus");
    assert.equal(view.work[0].project.id,entry.id);
    assert.equal(view.current.key,view.work[0].key);
    assert.equal(view.work.length,data.projects.length);
    assert.ok(view.visible("cv"));
  }
  data.studio={...data.studio,stops:{portofolio:{visible:false},cv:{visible:false}}};
  const hidden=readingView(data,"id","programmer",entry.slug);
  assert.ok(!hidden.role && !hidden.current && !hidden.work.length);
});
