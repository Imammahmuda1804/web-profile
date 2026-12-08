const {chromium}=require("C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const server="http://127.0.0.1:3000";
const dir="C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed";
const shot=(page,file)=>page.screenshot({path:path.join(dir,"cobalt-"+file+".png"),animations:"disabled"});
const checkOverflow=async(page,w)=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),w,"No horizontal overflow at "+w);
async function imgReady(page,selector){
 await page.locator(selector).first().scrollIntoViewIfNeeded();
 await page.waitForFunction(sel=>document.querySelector(sel)?.naturalWidth>0,selector);
}
(async()=>{
 const browser=await chromium.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true,args:["--disable-extensions","--disable-gpu","--no-proxy-server"]});
 try{
 const ctx=await browser.newContext({viewport:{width:1440,height:900},colorScheme:"light",permissions:["clipboard-read","clipboard-write"]});
 const page=await ctx.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 assert.equal((await page.goto(server+"/",{waitUntil:"load",timeout:45000})).status(),200);
 await page.evaluate(()=>document.fonts.ready);
 await page.addStyleTag({content:"nextjs-portal {display:none!important}"});
 await imgReady(page,".portrait-image");
 await checkOverflow(page,1440);
 assert.match(await page.locator(".portrait-image").getAttribute("src"),/imam-blue/);
 assert.equal(await page.locator('img[src*="foto-profil"], img[src*="proyek-1"]').count(),0);
 await page.evaluate(()=>scrollTo(0,0));
 await shot(page,"desktop");
 await page.locator("#portofolio").scrollIntoViewIfNeeded();
 await page.evaluate(()=>{const box=document.querySelector("#portofolio").getBoundingClientRect();window.scrollTo(0,window.scrollY+box.top-62)});
 await shot(page,"project-index");
 await page.getByRole("button",{name:"UI/UX",exact:true}).click();
 assert.ok(await page.locator(".work-row").count()<8);
 await page.getByRole("button",{name:/Redesign UI Aplikasi Mtix/}).focus();
 await page.keyboard.press("Enter");
 assert.match(await page.locator("#work-preview-title").textContent(),/Mtix/);
 const toProject=page.locator("#project-preview").getByRole("link",{name:"Lihat Studi Kasus"});
 assert.match(await toProject.getAttribute("href"),/mtix-redesign-ui$/);
 await page.getByRole("button",{name:"Semua",exact:true}).first().click();
 await page.getByRole("button",{name:/Platform Pengajuan/}).click();
 await imgReady(page,"#project-preview img");
 await page.locator("#project-preview .project-preview").click();
 assert.equal(await page.locator("dialog[open]").count(),1);
 await page.keyboard.press("Escape");
 assert.equal(await page.locator("dialog[open]").count(),0);
 const front=page.locator(".certificate-sheet-front");
 await imgReady(page,".certificate-sheet-front img");
 await page.evaluate(()=>{const rect=document.querySelector("#certifications").getBoundingClientRect();window.scrollTo(0,window.scrollY+rect.top-50)});
 await shot(page,"certificates");
 let box=await front.boundingBox();
 if(box.y+box.height>870){await front.scrollIntoViewIfNeeded();box=await front.boundingBox()}
 await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);
 await page.mouse.down();
 await page.mouse.move(box.x+15,box.y+box.height*.5,{steps:13});
 await page.mouse.up();
 await page.waitForFunction(()=>document.querySelector(".certificate-sheet-front").dataset.sheet==="appendix");
 await page.getByRole("button",{name:"Perbesar sertifikat"}).click();
 assert.equal(await page.locator("dialog[open]").count(),1);
 await page.keyboard.press("Escape");
 assert.equal(await page.locator("dialog[open]").count(),0);
 const experience=page.locator(".experience-item");
 if(await experience.count()>1){
  await experience.nth(1).locator("summary").click();
  assert.equal(await experience.nth(1).getAttribute("open"),"");
  assert.equal(await experience.nth(0).getAttribute("open"),null);
 }
 await page.getByRole("button",{name:"Salin email"}).click();
 assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/@/);
 await page.evaluate(()=>scrollTo(0,0));
 const fullCount=await page.evaluate(async()=>{
  const images=[...document.querySelectorAll("main img")].filter(img=>!img.closest("dialog"));
  for(const img of images) img.loading="eager";
  await Promise.allSettled(images.map(img=>img.decode()));
  return images.filter(img=>img.naturalWidth>0).length;
 });
 assert.ok(fullCount>=3);
 await page.screenshot({path:path.join(dir,"cobalt-full.png"),animations:"disabled",fullPage:true});
 const axePath=path.join(process.cwd(),"node_modules","axe-core","axe.min.js");
 if(fs.existsSync(axePath)){
  await page.addScriptTag({path:axePath});
  const violations=await page.evaluate(async()=> (await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
  console.log("Accessibility",JSON.stringify(violations));
  assert.deepEqual(violations,[]);
 }
 assert.equal((await page.goto(server+"/en/projects/tourism-bi-platform",{waitUntil:"load",timeout:45000})).status(),200);
 assert.equal(await page.locator("main h1").count(),1);
 await page.addStyleTag({content:"nextjs-portal {display:none!important}"});
 await shot(page,"case-study");
 assert.deepEqual(errors,[]);
 console.log("Desktop: project filters, keyboard selection, image modal, certificate drag and viewer, experience, email copy, localized project page.");
 for(const w of [390,320,768,1024]){
  const touch=w<768;
  const phone=await browser.newContext({viewport:{width:w,height:844},isMobile:touch,hasTouch:touch,colorScheme:w===390?"dark":"light",reducedMotion:"reduce"});
  const mobile=await phone.newPage();
  assert.equal((await mobile.goto(server+(w===390?"/en":"/"),{waitUntil:"load",timeout:45000})).status(),200);
  await checkOverflow(mobile,w);
  if(w===390){
   await imgReady(mobile,".portrait-image");
   await mobile.addStyleTag({content:"nextjs-portal {display:none!important}"});
   await mobile.evaluate(()=>scrollTo(0,0));
   await shot(mobile,"mobile");
   await mobile.getByRole("button",{name:"Open menu"}).click();
   await mobile.getByRole("link",{name:"Projects",exact:true}).last().click();
   assert.equal(await mobile.getByRole("button",{name:"Open menu"}).getAttribute("aria-expanded"),"false");
   const selector=mobile.getByRole("combobox",{name:"Choose a project"});
   await selector.selectOption("lms-pt-inovindo");
   assert.match(await mobile.locator("#work-preview-title").textContent(),/Learning Management System/);
   await shot(mobile,"mobile-work");
   const sheet=mobile.locator(".certificate-sheet-front");
   await imgReady(mobile,".certificate-sheet-front img");
   const bounds=await sheet.boundingBox();
   const cdp=await phone.newCDPSession(mobile);
   const x=Math.round(bounds.x+bounds.width*.78),y=Math.round(bounds.y+bounds.height*.55);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
   for(let dx=15;dx<=110;dx+=15)await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x-dx,y}]});
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   await mobile.waitForFunction(()=>document.querySelector(".certificate-sheet-front").dataset.sheet==="appendix");
  }
  await phone.close();
 }
 console.log("Responsive: 320, 390, 768 and 1024 px. Mobile menu and project picker work with reduced motion.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
