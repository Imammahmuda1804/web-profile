import { roleHash, roleEvidence, skillEvidence, proofSummary } from "../lib/studioEvidence.mjs";
import { monitorSample, workSample } from "../lib/studioEvidence.mjs";
import { guidedStops, focusDecks, padangMood } from "../lib/guidedTour.mjs";
import { separateDrafts, includeDrafts, dayKey, periodCounts, homeSeo, missingFields } from "../lib/publication.mjs";
import { publicAddress, publishedLinks, linkState } from "../lib/linkReport.mjs";
import { eventKey } from "../lib/studioEvents.mjs";
import { notebookPages, savedStyle, visualStyles } from "../lib/studioStyles.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { experienceBoard } from "../components/portfolio/studio/experienceBoard.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { albumPhotos, boardPhotos, collection, frontPage, shelfLayout, printKeys, studioImages } from "../lib/studioCollection.mjs";
import { builtInMusic, studioSettings, stopIds, makeDecks, itinerary } from "../lib/studioTour.mjs";
import { mergePortfolio, validatePortfolio } from "../lib/portfolioSchema.mjs";
import { defaultPortfolioData } from "../data/portfolio.js";
import { getLocalizedData } from "../data/translations.js";
import { normalizeProjects } from "../lib/projectModel.mjs";
import { withRanahPresentation } from "../lib/ranahPresentation.mjs";
import { isStudioMP3 } from "../lib/studioMusic.mjs";

const asset = name => readFile(new URL("../public/studio/" + name, import.meta.url));

test("Studio music accepts actual MP3 frames and rejects tags alone, truncation and other assets",async()=>{
  const track=await asset("jendela-sore.mp3");
  for(const song of builtInMusic){
    assert.match(song.url,/^\/studio\/[a-z-]+\.mp3$/);
    assert.ok(isStudioMP3(await asset(song.url.split("/").at(-1))),song.title);
  }
  assert.ok(!isStudioMP3(Buffer.from("ID3")));
  assert.ok(!isStudioMP3(track.subarray(0,track.length-200)));
  assert.ok(!isStudioMP3(await asset("day.webp")));
});

test("Newspaper opens the latest published entry at its displayed stop and deck index",()=>{
  const decks={
    portofolio:[{project:{year:"2023"}},{project:{year:"2024 – 2026"}}],
    certifications:[{certificate:{issuedDate:"18 August 2026"}},{certificate:{issuedDate:"28 Agustus 2026"}}],
    education:[{key:1,title:"Campus"},{key:1,title:"Achievement"}],
  };
  const stops=[{id:"laptop",source:"portofolio"},{id:"education",source:"education"},{id:"certifications",source:"certifications"}];
  const portfolio={achievements:[{id:1,title:"Achievement",period:"3 September 2026"}]};
  const stories=frontPage(decks,stops,portfolio);
  assert.deepEqual(stories.map(({id,index})=>[id,index]),[["education",1],["certifications",1],["laptop",1]]);
  assert.deepEqual(frontPage(decks,stops.slice(0,1),portfolio).map(s=>s.id),["laptop"]);
  assert.deepEqual(frontPage({...decks,education:decks.education.slice(0,1)},stops.slice(1,2),portfolio),[]);
});

test("Removing a manga keeps the remaining covers centred in their original order",()=>{
  const positions=shelfLayout(["Manga1","Watch"]);
  assert.deepEqual(Object.keys(positions),["Manga","Manga2","Manga3"]);
  assert.equal(positions.Manga2,-1.3995);
  assert.ok(Math.abs(positions.Manga3-positions.Manga-.826)<1e-6);
  assert.deepEqual(shelfLayout(printKeys),{});
});

test("Model and CV evidence follow a CMS slug across reordering and languages",()=>{
  const studio=studioSettings();
  const key="kpr-housing-platform";
  studio.assignments[key]={roles:["quality-assurance"],model:"MiniStudio"};
  studio.mood="rain";
  studio.stops.portofolio.animation=false;
  studio.track={id:"7669b089-05cf-470a-8725-c668c36c4bc7",title:"My track"};
  const check=validatePortfolio({...defaultPortfolioData,projects:[...defaultPortfolioData.projects].reverse(),studio});
  assert.ok(check.success);
  for(const lang of ["id","en"]) {
    const decks=content(check.data,lang);
    assert.equal(decks.music[0].title,studio.track.title);
    assert.equal(decks.models.find(c=>c.key===key).model,"MiniStudio");
    assert.equal(decks.portofolio.find(c=>c.key===key).model,"MiniStudio");
    assert.ok(decks.cv.find(c=>c.role==="quality-assurance").examples.some(c=>c.key===key));
    assert.ok(!decks.cv.find(c=>c.role==="programmer").examples.some(c=>c.key===key));
    assert.ok(decks.cv.find(c=>c.role==="digital-marketing").credential>=0);
  }
  for(const bad of [{mood:"unknown"},{track:{id:"https://example.org",title:"Test"}},{travelPhoto:"https://example.org/file.jpg"},
    {assignments:{[key]:{model:"custom",roles:[]}}},{assignments:{[key]:{model:"House",roles:["unknown"]}}}]) {
    assert.equal(validatePortfolio({...defaultPortfolioData,studio:{...studio,...bad}}).success,false);
  }
});

test("Every project can be projected including a new text-only project",()=>{
  const projects=[{id:71,slug:"new-work",title:"CMS Work",images:[]},{id:72,slug:"another",title:"Another",images:["/images/proyek-3.webp"]}];
  const decks=content({...defaultPortfolioData,projects,featuredProjectSlugs:[]});
  assert.deepEqual(decks.models.map(p=>p.key),decks.portofolio.map(p=>p.key));
  assert.deepEqual(decks.models.find(p=>p.key==="new-work").slides,[]);
  assert.equal(decks.models.find(p=>p.key==="another").slides.length,1);
});
test("Skills survive edits, reordering, hidden entries, missing evidence and six or more categories",()=>{
  const defaults=defaultPortfolioData;
  const skills=Array.from({length:8},(_,i)=>({id:i,title:"Topik "+i,title_en:"Topic "+i,visible:i!==4,
    description:"Uraian",description_en:"Summary",application:"Contoh",application_en:"Example",color:"#228877",
    items:[{name:"Name",note:"Catatan",note_en:"Note",logoId:defaults.techStack[0].id}],
    projectIds:[defaults.projects[0].id,"deleted"],certificateIds:[defaults.certifications[0].id]}));
  const draft=validatePortfolio({...defaults,skillsEdition:1,skillCategories:skills});
  assert.ok(draft.success);
  const en=content(mergePortfolio(defaults,draft.data),"en").skills;
  assert.equal(en.length,7);
  assert.equal(en[5].title,"Topic 6");
  assert.equal(en[5].text,"Summary");
  assert.equal(en[5].skills[0].note,"Note");
  assert.equal(en[5].skills[0].logo,defaults.techStack[0].image);
  assert.equal(en[5].examples.length,1);
  assert.equal(en[5].credentials.length,1);
  const merged=mergePortfolio(defaults,{...defaults,skillsEdition:1,skillCategories:defaults.skillCategories.filter(x=>x.id!=="data-ai")});
  assert.ok(!content(merged).skills.some(s=>s.key==="data-ai"));
});
test("CMS playlist preserves order, rejects duplicates and always has a playable built-in track",()=>{
  const studio=studioSettings();
  const song={id:"7669b089-05cf-470a-8725-c668c36c4bc7",title:"Track",artist:"Artist"};
  const data={...defaultPortfolioData,studio:{...studio,playlist:[song]}};
  assert.ok(validatePortfolio(data).success);
  assert.deepEqual(content(data).music.map(s=>s.title),["Track","Jendela Sore","I Really Want to Stay at Your House","Lumière"]);
  data.studio.playlist.push(song);
  assert.equal(validatePortfolio(data).success,false);
  data.studio.playlist=[{...song,enabled:false}];
  assert.deepEqual(content(data).music.map(s=>s.title),["Jendela Sore","I Really Want to Stay at Your House","Lumière"]);
});

test("Legacy KPR image stays editable without misattributing another product to the project",()=>{
  const project={id:31,slug:"kpr-housing-platform",title:"KPR",images:["/proyek-3.png","/images/credential.webp"]};
  const data={...defaultPortfolioData,projects:[project],featuredProjectSlugs:[]};
  assert.deepEqual(content(data).models[0].slides,["/images/credential.webp"]);
  assert.equal(project.images.length,2);
});

test("Studio export decodes with the web loader and preserves moving Blender parts", async () => {
  const buffer = await asset("studio.glb");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene,parser } = await loader.parseAsync(Uint8Array.from(buffer).buffer, "");
  assert.ok(buffer.length < 5_000_000);
  assert.equal(scene.children.length,86);
  let farCount=0;
  for(const node of scene.children){
    const far=node.userData.farIndices;
    const index=far==null?node.geometry.index:await parser.getDependency("accessor",far);
    assert.ok(index.array.every(v=>v<node.geometry.attributes.position.count));
    farCount+=index.count/3;
  }
  assert.ok(farCount<95000);
  // A truncated icosahedron also places its corners on a sphere. Check
  // tessellation, radial error and smooth normals as well as dimensions.
  const sphere=scene.getObjectByName("Football").geometry;
  const {position,normal}=sphere.attributes;
  assert.ok(sphere.index.count/3>=4800);
  for(let i=0;i<position.count;i++){
    const x=position.getX(i)-1.167,y=position.getY(i)-.34,z=position.getZ(i)-1.017;
    assert.ok(Math.abs(Math.hypot(x,y,z)-.298)<.0001);
    assert.ok((x*normal.getX(i)+y*normal.getY(i)+z*normal.getZ(i))/.298>.997);
  }
  for(const name of ["GoldenBall","Football","Scarf","Jersey"]){
    const obj=scene.getObjectByName(name);
    const {uv,position}=obj.geometry.attributes;
    assert.equal(uv.count,position.count);
    assert.ok(uv.array.every(v=>Number.isFinite(v) && v>=0 && v<=1));
    assert.equal(obj.userData.farIndices,undefined);
  }
  for(const file of ["panels23.png","jersey23.jpg","scarf23.jpg"])assert.ok((await asset(file)).length>1000);
  assert.ok(scene.children.reduce((n,obj)=>n+obj.geometry.index.count/3,0)<150000);
  const parts = { Memory: scene.getObjectByName("Memory"), Memento: scene.getObjectByName("Memento") };
  const board = experienceBoard(parts, () => () => {});
  const notes = parts.Memory.geometry.index;
  for (const count of [5, 2, 4, 1, 3, 0]) {
    const photos = boardPhotos(Array.from({length:count}, (_,i)=>({title:String(i),image:"/studio/House.webp"})));
    board.update(photos);
    assert.equal(board.mounts.filter(m=>m.visible).length,count);
    assert.equal(parts.Memory.geometry.index.count, count ? 648 : notes.count);
    assert.equal(parts.Memento.visible,false);
    const boxes = board.mounts.slice(0,count).map((mount,i)=>{
      assert.equal(mount.userData.boardSlot,i);
      mount.updateMatrix();
      const {index,attributes:{position}}=mount.geometry;
      assert.equal(index.count,450);
      const x=[],y=[];
      for(const v of index.array){
        const point=mount.position.clone().fromBufferAttribute(position,v).applyMatrix4(mount.matrix);
        x.push(point.x);
        y.push(point.y);
      }
      const box={left:Math.min(...x),right:Math.max(...x),bottom:Math.min(...y),top:Math.max(...y)};
      assert.ok(box.left>.685 && box.right<2.455 && box.top<3.475 && box.bottom>2.305);
      return box;
    });
    for(const [i,a] of boxes.entries()) for(const b of boxes.slice(i+1)){
      assert.ok(a.right<b.left || a.bottom>b.top, "the actual photo meshes must not overlap");
    }
  }
  board.dispose();
  assert.equal(parts.Memory.geometry.index,notes);
  const required = [
    ...Object.keys(collection),"HobbyShelf","Curtain","Cables",
    "Watch","Bugle","Mask","Thesis","ThesisCover","Tassel","Cap","Diploma","Earth42","WebBeam","Manga","Manga1","Manga2","Manga3","Tubes","Memento","Metro","Decal","Launcher","Gamepad","Photo","Strap","Keyboard","Arm","CityPrint","SpiderBot","Sneakers","Gadang","Ticket","Calendar","Dial","Textiles","Leaves","Clouds","Grove","Optics",
    "Audio","Books","Certificate","Certificates","Clock","Desk","Hills","Laptop","Lid","Lumbar","Stand","Tablet",
    "Room","Chair","Monitor","Phone","Receiver","Server","Lamp","Cabinet","Pass","Memory",
    "Player","Record","Tray","Projector","Printer","Paper",
    ...Array.from({ length:5 }, (_,i) => "Module"+i),
    ...[0,1,2].flatMap(i => ["Drawer"+i,"Folder"+i]),
  ];
  // Blender Z is Y in the exported scene. Both props rest on the newspaper.
  function boundsOf(name){
    const geometry=scene.getObjectByName(name).geometry;
    geometry.computeBoundingBox();
    return geometry.boundingBox;
  }
  const paper=boundsOf("Bugle"),fabric=boundsOf("Mask"),watch=boundsOf("Watch");
  for(const prop of [fabric,watch]){
    assert.ok(Math.abs(prop.min.y-paper.max.y)<.003);
    assert.ok(prop.min.x>paper.min.x && prop.max.x<paper.max.x);
    assert.ok(prop.min.z>paper.min.z && prop.max.z<paper.max.z);
  }
  assert.ok(fabric.max.y-fabric.min.y<.17);
  assert.ok(fabric.max.y<watch.max.y);
  const house=boundsOf("Gadang");
  assert.ok(house.min.x>0 && house.max.x<boundsOf("Clock").min.x);
  const spider=scene.getObjectByName("Earth42");
  spider.geometry.computeBoundingBox();
  const bounds=spider.geometry.boundingBox;
  assert.ok(bounds.max.y<3.43 && bounds.min.y>3.005 && bounds.min.y<3.10);
  assert.ok(bounds.max.x< -.48 && bounds.min.x> -.95);
  assert.ok(collection.Earth42);
  for (const name of required) {
    const mesh = scene.getObjectByName(name);
    assert.ok(mesh?.isMesh, name);
    assert.deepEqual(mesh.position.toArray(), [0,0,0], name);
    const { position, normal, color } = mesh.geometry.attributes;
    assert.ok(position.count > 0, name);
    assert.equal(position.count, normal.count, name);
    assert.equal(position.count, color.count, name);
  }
});

test("All chapters and the projector have a WebP fallback", async () => {
  const shots = JSON.parse(await readFile(new URL("../components/portfolio/studio/shots.json",import.meta.url)));
  const views = { home:["day","night"], models:["Projector"], experience:["experience-board"] };
  assert.deepEqual(Object.keys(shots),["home",...stopIds]);
  for (const [id,pose] of Object.entries(shots)) {
    assert.equal(pose.length,6,id);
    assert.ok(pose.every(Number.isFinite) && pose[3] > 0,id);
    for (const view of views[id] || [id]) {
      const image = await asset(view + ".webp");
      assert.equal(image.toString("ascii",8,12),"WEBP",view);
      assert.equal(image.readUInt32LE(4)+8,image.length,view);
    }
  }
});

function content(data,lang="id") {
  const local=getLocalizedData(data,lang);
  local.projects=normalizeProjects(withRanahPresentation(local.projects),local.featuredProjectSlugs,lang);
  return makeDecks(local,lang);
}

test("Studio separates the portfolio story from the thesis and respects later CMS edits",()=>{
  const thesis=defaultPortfolioData.projects.find(p=>p.slug==="tourism-bi-platform");
  const site={...thesis,title:"Website Portofolio Pribadi",title_en:"Personal Portfolio Website",
    websiteUrl:"https://portfolio.example",links:{repo:"https://github.com/Imammahmuda1804/web-profile"}};
  const ranah={id:789,title:"Ranah Insight",websiteUrl:"https://ranahinsight.web.id",images:[]};
  const data=mergePortfolio(defaultPortfolioData,{projects:[site,ranah]});
  for(const lang of ["id","en"]) {
    const decks=content(data,lang);
    const personal=decks.portofolio.find(c=>c.key===site.slug);
    assert.equal(personal.title,"Studio Imam");
    assert.match(personal.text,/Blender/);
    assert.match(personal.project.caseStudy.solution,/Three\.js/);
    assert.match(decks.portofolio.find(c=>c.project.isRanah).project.caseStudy.result,/48 /);
    assert.equal(decks.skills.length,5);
    assert.ok(decks.skills.find(c=>c.key==="data-ai").example.project.isRanah);
  }
  const custom="Saya membuat situs dwibahasa untuk pameran baru.";
  data.projects[0].summary=custom;
  data.profile.about+="\n\nProfil terbaru.";
  data.profile.headline="Judul dari CMS";
  const fresh=content(data);
  assert.equal(fresh.portofolio.find(c=>c.key===site.slug).text,custom);
  assert.equal(fresh.about[0].detail,data.profile.about);
  assert.equal(fresh.home[0].text,"Judul dari CMS");
});

test("The internship is shown once and the official certificate name stays available",()=>{
  const internship={id:776,institution:"Pt Inovindo Digital Media",major:"",major_en:"Software developer Intern"};
  const data={...defaultPortfolioData,education:[...defaultPortfolioData.education,internship]};
  for(const lang of ["id","en"]) {
    const decks=content(data,lang);
    assert.ok(decks.experience.some(c=>c.title==="Web Developer Intern"));
    assert.ok(!decks.education.some(c=>c.key===internship.id));
    assert.match(decks.education[0].text,lang==="en"?/GPA 3\.40/:/IPK 3,40/);
    const credential=decks.certifications.find(c=>c.title==="AI-Based Digital Marketing");
    assert.match(credential.certificate.name,/BNSP/);
  }
  assert.ok(content({...data,experiences:[]}).education.some(c=>c.key===internship.id));
});

test("Existing portfolios load without settings and the CMS round trips studio choices",()=>{
  const settings=studioSettings();
  assert.equal(validatePortfolio(defaultPortfolioData).success,true);
  const decks=content(defaultPortfolioData);
  assert.equal(decks.portofolio.length,defaultPortfolioData.projects.length);
  assert.equal(decks.certifications.length,defaultPortfolioData.certifications.length);
  settings.stops.skills.visible=false;
  settings.order.reverse();
  Object.assign(settings.stops.connect,{source:"certifications",title_en:"My papers",text:"Dokumen saya",angle:11});
  const merged=mergePortfolio(defaultPortfolioData,{studio:settings});
  const check=validatePortfolio(merged);
  assert.equal(check.success,true,JSON.stringify(check.error?.issues));
  assert.deepEqual(check.data.studio,settings);
  const tour=itinerary(settings,decks,"en");
  assert.equal(tour[1].id,"connect");
  assert.equal(tour[1].title,"My papers");
  assert.equal(tour[1].source,"certifications");
  assert.equal(itinerary(settings,decks,"id")[1].text,"Dokumen saya");
  assert.ok(!tour.some(s=>s.id==="skills"));
});

test("Nine main stops retain direct object access and older studio drafts open with a player",()=>{
  const settings=studioSettings();
  const decks=content(defaultPortfolioData);
  const stops=itinerary(settings,decks,"id");
  assert.deepEqual(stops.filter(s=>s.inTour).map(s=>s.id),["home","monitor","portofolio","experience","skills","education","certifications","cv","connect"]);
  assert.deepEqual(stops.filter(s=>!s.inTour).map(s=>s.id),["about","models","laptop","tablet","music"]);
  assert.equal(stops.find(s=>s.id==="music").title,"Musik");
  assert.equal(decks.music[0].title,"Jendela Sore");
  assert.equal(settings.layer,"card");
  assert.equal(decks.home[0].text,"Lulusan Teknologi Rekayasa Perangkat Lunak");
  assert.equal(itinerary({...settings,audio:false},decks,"id").some(s=>s.id==="music"),false);
  const old=JSON.parse(JSON.stringify(settings).replaceAll('"music"','"approach"'));
  old.stops.approach.text="48 skenario uji";
  old.layer="archive";
  old.stops.about.inTour=true;
  const draft=validatePortfolio({...defaultPortfolioData,studio:old});
  assert.equal(draft.success,true);
  assert.equal(draft.data.studio.layer,"archive");
  assert.equal(draft.data.studio.stops.music.text,"");
  assert.equal(draft.data.studio.stops.about.inTour,true);
  assert.ok(!validatePortfolio({...defaultPortfolioData,studio:{...settings,layer:"unexpected"}}).success);
});

test("No blank stops when collections are empty, new documents appear without editing the model",()=>{
  const data={...defaultPortfolioData,certifications:[],projects:[],experiences:[],skillCategories:[]};
  const stops=()=>itinerary(studioSettings(),content(data),"id").map(s=>s.id);
  assert.ok(!stops().includes("certifications"));
  assert.ok(!stops().includes("portofolio"));
  assert.ok(!stops().includes("models"));
  data.certifications=[{id:52,name:"Certificate 52",issuer:"Issuer"}];
  data.projects=[defaultPortfolioData.projects[0]];
  assert.ok(stops().includes("portofolio"));
  assert.equal(content(data,"en").certifications[0].title,"Certificate 52");
});

test("Studio validation rejects duplicate stops, unsupported sources and extreme camera values",()=>{
  const studio=studioSettings();
  const valid=overrides=>validatePortfolio({...defaultPortfolioData,studio:{...studio,...overrides}}).success;
  assert.ok(!valid({order:["skills","skills"]}));
  assert.ok(!valid({order:["missing"]}));
  assert.ok(!valid({duration:0}));
  for (const value of [{source:"missing"},{zoom:500},{pitch:99},{text:"a".repeat(261)}]) {
    assert.ok(!valid({stops:{about:{...studio.stops.about,...value}}}));
  }
});


test("CMS collection accepts legacy photos, preserves art and rejects untrusted images",async()=>{
  const studio=studioSettings({
    photos:["/images/old.jpg",{src:"/images/pmm.jpg",zoom:155,focusX:73,title:"Bandung"}],
    exchangePhoto:"/images/pmm.jpg",art:{Manga:"/images/cover.jpg"},hiddenProps:["Decal"],
  });
  const valid=overrides=>validatePortfolio({...defaultPortfolioData,studio:{...studio,...overrides}}).success;
  assert.ok(valid({}));
  assert.equal(albumPhotos(studio,"/images/portrait.jpg").length,2);
  assert.equal(albumPhotos(studioSettings(),"/images/portrait.jpg")[0].portrait,true);
  assert.ok(studioImages(studio).includes("/images/cover.jpg"));
  assert.ok(studioImages(studio).includes("/images/pmm.jpg"));
  assert.ok(!valid({art:{Manga:"https://invalid.example/image.jpg"}}));
  assert.ok(!valid({photos:[{src:"/images/a.jpg",zoom:401}]}));
  assert.ok(!valid({hiddenProps:["Desk"]}));
  assert.ok(!valid({art:{Monitor:"/images/pmm.jpg"}}));
  for (const name of printKeys) assert.ok(collection[name]);
  for (const [, ,pose] of Object.values(collection))assert.ok(pose.length===7 && pose.every(Number.isFinite));
  assert.ok((await asset("prints18.webp")).length<1024*1024);
});

test("Only the first five images go on the board, in CMS order, without trimming the experience deck",()=>{
  const rows=Array.from({length:9},(_,id)=>({
    id, title:"Pengalaman "+id, title_en:"Experience "+id, date:"2026", description:"Cerita "+id,
    image:[0,3].includes(id)?"":"/images/entry-"+id+".jpg",
  }));
  const parsed=validatePortfolio({...defaultPortfolioData,experiences:rows});
  assert.ok(parsed.success);
  for(const lang of ["id","en"]){
    const deck=content(parsed.data,lang).experience;
    assert.equal(deck.length,9);
    assert.equal(deck.at(-1).image,rows.at(-1).image);
    assert.equal(deck.at(-1).text,"Cerita 8");
    const photos=boardPhotos(deck);
    assert.deepEqual(photos.map(p=>p.index),[1,2,4,5,6]);
    assert.deepEqual(photos.map(p=>p.caption),photos.map(p=>deck[p.index].title));
    assert.deepEqual(photos.map(p=>p.src),photos.map(p=>rows[p.index].image));
    assert.equal(albumPhotos(studioSettings({photos:[rows[1].image]}),"",deck).length,7);
  }
  const reordered=[rows[8],...rows.slice(0,8)];
  assert.deepEqual(boardPhotos(reordered).map(p=>p.index),[0,2,3,5,6]);
  assert.equal(boardPhotos(reordered)[0].src,rows[8].image);
  reordered[0]={...rows[8],image:""};
  assert.equal(boardPhotos(reordered).at(-1).src,rows[6].image);
  assert.deepEqual(boardPhotos([{title:"No photo"}]),[]);
  assert.deepEqual(boardPhotos([]),[]);
  assert.ok(!validatePortfolio({...defaultPortfolioData,experiences:[{...rows[1],image:"https://invalid.example/test.jpg"}]}).success);
});

test("Legacy studio images migrate once, follow renamed experiences and stay removed",async()=>{
  const experiences=[{id:3,title:"PMM 04"},{id:1,title:"Magang",subtitle:"PT Inovindo"}];
  const studio=studioSettings({exchangePhoto:"/images/pmm.jpg"});
  const result=validatePortfolio({...defaultPortfolioData,experiences,studio});
  assert.ok(result.success);
  const data=result.data;
  assert.equal(data.studio.exchangePhoto,undefined);
  assert.deepEqual(data.experiences.map(e=>e.image),["/images/pmm.jpg","/studio/internship.svg"]);
  assert.ok((await asset("internship.svg")).length>1000);
  assert.ok((await asset("experience-board.webp")).length>1000);
  const edited=[{...data.experiences[1],image:""},{...data.experiences[0],title:"Kampus"}];
  const saved=validatePortfolio({...data,experiences:edited}).data;
  assert.deepEqual(saved.experiences,edited);
  assert.equal(boardPhotos(saved.experiences)[0].index,1);
  const unmatched=validatePortfolio({...defaultPortfolioData,studio,experiences:[]}).data;
  assert.equal(albumPhotos(unmatched.studio,"")[0].src,"/images/pmm.jpg");
  assert.equal(studio.exchangePhoto,"/images/pmm.jpg");
  assert.equal(experiences[0].image,undefined);
});

test("Style preferences preserve the old comic switch and respect the jersey unlock",()=>{
  assert.equal(savedStyle(null,"on",false),"comic");
  assert.equal(savedStyle("match",null,false),"original");
  assert.equal(savedStyle("match",null,true),"match");
  assert.equal(savedStyle("unknown",null,true),"original");
  assert.equal(savedStyle("original","on",true),"original");
  assert.equal(Object.keys(visualStyles).length,6);
  for(const preset of Object.values(visualStyles))assert.ok(builtInMusic.some(s=>s.id===preset.song));
});
test("After Hours accepts bilingual edits, keeps other defaults and skips empty pages per language",()=>{
  const studio=studioSettings({afterHours:{football:{id:"",en:"New note"}}});
  assert.equal(notebookPages(studio,false).length,6);
  assert.equal(notebookPages(studio,true)[0].body,"New note");
  assert.equal(validatePortfolio({...defaultPortfolioData,studio}).success,true);
  studio.afterHours.football.id="x".repeat(501);
  assert.equal(validatePortfolio({...defaultPortfolioData,studio}).success,false);
});

test("Role links survive renaming and reordering. Evidence follows real projects, experience and credentials",()=>{
  const decks=content(defaultPortfolioData);
  assert.deepEqual(decks.cv.map(c=>roleHash(c.role)),["programmer","system-analyst","quality-assurance","it-support","digital-marketing"]);
  assert.equal(roleHash("home"),"cv-home");
  assert.equal(roleHash("UX & UI"),"cv-UX%20%26%20UI");
  assert.equal(roleHash("ux~id"),"cv-ux%7Eid");
  assert.equal(proofSummary({caseStudy:{result:"Akurasi 90,61%. Ada 48 skenario black box."}},"quality-assurance"),"Ada 48 skenario black box.");
  const marketing=decks.cv.find(c=>c.role==="digital-marketing");
  assert.ok(roleEvidence(marketing,decks).some(link=>link.source==="certifications"));
  assert.ok(roleEvidence(decks.cv[0],decks).some(link=>link.source==="experience"));
  const roles=defaultPortfolioData.profile.cvRoles.map(c=>({...c,label:"Baru "+c.id})).reverse();
  const revised=content({...defaultPortfolioData,profile:{...defaultPortfolioData.profile,cvEdition:1,cvRoles:roles}});
  assert.equal(roleHash(revised.cv[0].role),"digital-marketing");
});

test("Skill evidence includes specific mentions only, with punctuation treated literally",()=>{
  const decks=content(defaultPortfolioData);
  const laravel=skillEvidence("Laravel",decks);
  assert.ok(laravel.some(link=>link.card.key==="kpr-housing-platform"));
  assert.ok(laravel.some(link=>link.source==="experience"));
  const minimal={portofolio:[{project:{tags:["JavaScript","C++","NextXjs"]}}],experience:[],certifications:[]};
  assert.equal(skillEvidence("Java",minimal).length,0);
  assert.equal(skillEvidence("Next.js",minimal).length,0);
  assert.equal(skillEvidence("C++",minimal).length,1);
});

test("Only supported actions, published projects and enabled CVs can create counters",async()=>{
  const profile={cvEdition:1,cvRoles:[{id:"qa",available:true,path:"/qa.pdf"},{id:"hidden",available:false,path:"/hidden.pdf"}]};
  const read=async()=>({profile,projects:[{slug:"porto"}]});
  const key=(target,action,slug)=>eventKey({target,action,slug},read);
  assert.equal(await key("cv","download","qa"),"download/qa");
  assert.equal(await key("cv","download","hidden"),null);
  assert.equal(await key("portofolio","demo","porto"),"demo/porto");
  assert.equal(await key("portofolio",undefined,"porto"),"project/porto");
  assert.equal(await key("laptop","github","fake"),null);
  assert.equal(await key("connect","email"),"contact/email");
  assert.equal(await key("home","exit"),"exit/home");
  assert.equal(await key("unknown","exit"),null);
  assert.equal(await key("connect","other"),null);
});

test("Custom bilingual introductions and lessons override presentation defaults",()=>{
  const d=structuredClone(defaultPortfolioData);
  d.profile.introLine="Pendamping";
  d.profile.introLine_en="Introduction";
  const project=d.projects.find(p=>p.slug==="kpr-housing-platform");
  project.caseStudy.lessons="Pelajaran";
  project.caseStudy.lessons_en="Lessons";
  const parsed=validatePortfolio(d);
  assert.ok(parsed.success);
  for(const lang of ["id","en"]){
    const decks=content(parsed.data,lang);
    assert.equal(decks.home[0].background,lang==="en"?"Introduction":"Pendamping");
    assert.equal(decks.portofolio.find(c=>c.key===project.slug).project.caseStudy.lessons,lang==="en"?"Lessons":"Pelajaran");
  }
});

test("Focus changes the order of examples and tour, preserving indexes in the source decks",()=>{
  for(const lang of ["id","en"]){
    const base=content(defaultPortfolioData,lang);
    const stops=itinerary(studioSettings(),base,lang);
    const original=base.portofolio.map(c=>c.key);
    for(const role of base.cv){
      const decks=focusDecks(base,role);
      const steps=guidedStops(stops,decks,role);
      assert.equal(steps[0].source,"home");
      assert.equal(steps.at(-1).source,"connect");
      assert.equal(decks.cv[steps.find(s=>s.source==="cv").index],role);
      assert.equal(decks.monitor[0].meta,role.title);
      assert.ok(monitorSample(role,lang==="en").heading);
      if(role.examples.length)assert.equal(decks.portofolio[0].key,role.examples[0].key);
      const qa=role.focus==="quality-assurance";
      if(qa)assert.deepEqual(monitorSample(role,lang==="en").rows.map(r=>r[1]),["22","20","6"]);
      const withSlides={...decks,models:decks.models.map(m=>({...m,slides:["a.webp"]}))};
      assert.equal(guidedStops(stops,withSlides,role).reduce((n,s)=>n+s.ms,0),60000);
      assert.equal(guidedStops(stops.filter(s=>s.source!=="portofolio"),decks,role).some(s=>s.source==="models"),false);
      assert.deepEqual(base.portofolio.map(c=>c.key),original);
    }
  }
  assert.equal(workSample({isRanah:true,caseStudy:{process:""}},"quality-assurance",false),null);
  assert.equal(monitorSample({screen:"Custom",title:"Example"},false).heading,"Custom");
});

test("Drafts leave no public records, attachments, skill references or role links, and restore in order",()=>{
  const d=structuredClone(defaultPortfolioData);
  const p=d.projects[0];
  p.draft=true;
  p.title="Private project";
  p.attachments=[{name:"Private diagram",src:"/images/credential.webp"}];
  d.skillCategories[0].projectIds=[p.id];
  d.studio={...studioSettings(),assignments:{[p.slug]:{roles:["programmer"]}}};
  d.featuredProjectSlugs=[p.slug];
  const record=validatePortfolio(d);
  assert.ok(record.success,record.error?.message);
  const {published,privateData}=separateDrafts(record.data);
  const publicCopy=mergePortfolio(defaultPortfolioData,JSON.parse(JSON.stringify(published)));
  assert.ok(validatePortfolio(publicCopy).success);
  assert.equal(publicCopy.projects.some(row=>row.slug===p.slug),false);
  assert.deepEqual(published.skillCategories[0].projectIds,[]);
  assert.deepEqual(published.featuredProjectSlugs,[]);
  assert.equal(published.studio.assignments[p.slug],undefined);
  assert.ok(!JSON.stringify(publicCopy).includes("Private diagram"));
  assert.deepEqual(includeDrafts(published,JSON.parse(JSON.stringify(privateData))),record.data);
  p.attachments[0].src="https://external.example/private.pdf";
  assert.equal(validatePortfolio(d).success,false);
});

test("A hidden Ranah project cannot leave its study displayed on the old studio row",()=>{
  const thesis=defaultPortfolioData.projects.find(p=>p.slug==="tourism-bi-platform");
  const site={...thesis,links:{demo:"https://portfolio.example"},title:"Website Portofolio Pribadi"};
  const hidden={slug:"ranah",draft:true,id:789,title:"Ranah",websiteUrl:"https://ranahinsight.web.id",images:[]};
  const {published,privateData}=separateDrafts({...defaultPortfolioData,projects:[site,hidden]});
  assert.equal(published.projects[0].caseStudy,null);
  assert.deepEqual(includeDrafts(published,privateData).projects,[site,hidden]);
});

test("Padang periods include the current local day and retain legacy counters only in all time",()=>{
  const now=new Date("2026-12-21T17:00Z");
  assert.equal(dayKey(now),"2026-12-22");
  assert.equal(padangMood(now),"midnight");
  assert.equal(padangMood(new Date("2026-12-21T23:00Z")),"morning");
  assert.equal(padangMood(new Date("2026-12-22T07:00Z")),"golden");
  const rows={"project/test":3,"2026-12-15/project/test":6,"2026-12-16/project/test":4,"2026-12-22/project/test":1};
  assert.deepEqual(periodCounts(rows,7,now),{"project/test":5});
  assert.deepEqual(periodCounts(rows,30,now),{"project/test":11});
  assert.deepEqual(periodCounts(rows,0,now),{"project/test":14});
});

test("SEO preview handles placeholder values without overwriting chosen text",()=>{
  const {profile}=defaultPortfolioData;
  assert.deepEqual(homeSeo(profile,{title:" test ",description:"dada"}),homeSeo(profile));
  assert.equal(homeSeo(profile,{title_en:"Imam · Portfolio"},"en").title,"Imam · Portfolio");
  assert.ok(missingFields({}).includes("gambar"));
  assert.ok(!missingFields({media:[{type:"image",src:"/a.webp"}]}).includes("gambar"));
});

test("Link checker deduplicates published links and distinguishes inconclusive checks",()=>{
  const demo="https://example.com/";
  assert.equal(publishedLinks({projects:[{draft:true,websiteUrl:"https://draft.example"},{links:{demo}}],certifications:[],socialLinks:[{href:demo}]}).length,1);
  for(const ip of ["127.0.0.1","192.168.0.1","172.16.0.1","169.254.169.254","0.0.0.0","10.1.1.1","::1","100.64.0.1","224.0.0.1"])assert.equal(publicAddress(ip),false);
  assert.equal(publicAddress("1.1.1.1"),true);
  assert.deepEqual([200,301,403,404,410,503,999,0].map(linkState),["ok","redirect","unknown","missing","missing","unknown","unknown","unknown"]);
});
