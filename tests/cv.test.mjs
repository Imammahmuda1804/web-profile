import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { defaultPortfolioData as defaults } from "../data/portfolio.js";
import { getLocalizedData } from "../data/translations.js";
import { cvBucket, cvCategories, cvDownloadName, cvObjectName, isCvPath, maxCvBytes, visibleCvs, withCvCategories } from "../lib/cv.mjs";
import { privateCvBucket, validateCvFile } from "../lib/server/cvFiles.mjs";
import { mergePortfolio, validatePortfolio } from "../lib/portfolioSchema.mjs";
import { itinerary, makeDecks, studioSettings } from "../lib/studioTour.mjs";
import { normalizeProjects } from "../lib/projectModel.mjs";

const file = "54a8c572-c3f2-46d0-80f6-aa6b86bf1056.pdf";
const entry = { id: "analyst", label: "Analis", label_en: "Analyst", path: "/api/cv/" + file, available:true,
  summary:"Pengolahan data", summary_en:"Data processing", fileName:"Analis.pdf" };
const main = defaults.profile.cvRoles[0];
const portfolio = rows => ({...defaults, profile:withCvCategories(defaults.profile,rows)});

function readBack(data) {
  const saved = validatePortfolio(data);
  assert.ok(saved.success, JSON.stringify(saved.error?.issues));
  const loaded = validatePortfolio(mergePortfolio(defaults, JSON.parse(JSON.stringify(saved.data))));
  assert.ok(loaded.success, JSON.stringify(loaded.error?.issues));
  return loaded.data;
}

test("CMS keeps CV ordering, custom roles, deletions, drafts and the primary download through a reload", () => {
  const hidden = { ...main, available:false };
  const rows = [hidden, entry, {id:"draft",label:"Draf",path:"",available:false}];
  const data = readBack(portfolio(rows));
  assert.deepEqual(data.profile.cvRoles, rows);
  assert.equal(data.profile.cvPath, entry.path);
  assert.deepEqual(visibleCvs(data.profile),[entry]);
  assert.equal(readBack(portfolio([entry,main])).profile.cvPath,entry.path);
  assert.equal(readBack(portfolio([main,entry])).profile.cvPath,main.path);
  const empty = readBack(portfolio([]));
  assert.deepEqual(empty.profile.cvRoles, []);
  assert.equal(empty.profile.cvPath, "");
  const deck = makeDecks({...getLocalizedData(empty,"id"),projects:[]},"id");
  assert.equal(itinerary(studioSettings(),deck,"id").some(s=>s.source==="cv"),false);
  assert.equal(cvCategories({...defaults.profile,cvPath:"/cv/arsip.pdf"})[0].path,"/cv/arsip.pdf");
});

test("A sixth category appears on the printer in both languages and keeps its selected project", () => {
  const slug = defaults.projects[0].slug;
  const roles = [...defaults.profile.cvRoles,entry];
  const studio = studioSettings({assignments:{[slug]:{roles:roles.map(row=>row.id)}}});
  const data = readBack({...portfolio(roles),studio});
  for (const lang of ["id","en"]) {
    const localized = getLocalizedData(data,lang);
    localized.projects = normalizeProjects(localized.projects,localized.featuredProjectSlugs,lang);
    const deck = makeDecks(localized,lang).cv;
    assert.equal(deck.length,6);
    const last = deck.at(-1);
    assert.equal(last.title,lang==="en"?entry.label_en:entry.label);
    assert.equal(last.text,lang==="en"?entry.summary_en:entry.summary);
    assert.equal(last.url,entry.path);
    assert.equal(last.examples[0].key,slug);
  }
});

test("CV schema rejects duplicate IDs, an active empty slot and links outside supported file locations",()=>{
  assert.equal(cvObjectName(entry.path),file);
  assert.equal(cvObjectName(main.path),undefined);
  assert.equal(cvDownloadName("Imam Mahmuda","IT / Staff"),"cv-imam-mahmuda-it-staff.pdf");
  assert.equal(validatePortfolio(portfolio([entry,entry])).success,false);
  for (const path of ["","/api/cv/x.pdf","//example.test/public.pdf","https://example.test/abc.pdf","/cv/../abc.pdf","/cv/file.html"]) {
    assert.equal(isCvPath(path),false);
    assert.equal(validatePortfolio(portfolio([{...entry,path}])).success,false);
  }
});

test("CV uploads require a readable PDF with pages and enforce the size limit", async()=>{
  const file = bytes => new File([bytes],"cv.pdf",{type:"application/pdf"});
  for(const {path} of defaults.profile.cvRoles) {
    assert.equal(await validateCvFile(file(await readFile(new URL("../public"+path,import.meta.url)))),null);
  }
  assert.match(await validateCvFile(file(new Uint8Array(maxCvBytes + 1))),/4 MB/);
  assert.ok(await validateCvFile(file("not a document")));
  assert.ok(await validateCvFile(file("%PDF-1.7\n%%EOF")));
  assert.ok(await validateCvFile(null));
});

test("CV storage is created privately once and refuses a public bucket",async()=>{
  let bucket;
  let calls=0;
  const storage={
    getBucket: async()=>bucket?{data:bucket}:{error:{statusCode:"404"}},
    createBucket: async(name,opts)=>{calls++;bucket={name,...opts};return {data:bucket};},
    from:name=>name,
  };
  assert.equal(await privateCvBucket(storage),cvBucket);
  assert.equal(await privateCvBucket(storage),cvBucket);
  assert.equal(calls,1);
  assert.equal(bucket.public,false);
  assert.deepEqual(bucket.allowedMimeTypes,["application/pdf"]);
  bucket.public=true;
  await assert.rejects(privateCvBucket(storage));
});
