const {chromium}=require("C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const a=require("node:assert/strict");
const path=require("node:path"),fs=require("node:fs");
const out="C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed";
const url="http://127.0.0.1:3000";
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",args:["--disable-gpu","--no-proxy-server"]});
 try {
 let desktop;
 for(const width of [1440,390,320,768,1024]){
  const c=await b.newContext({viewport:{width,height:width===1440?900:844},colorScheme:width===390?"dark":"light",reducedMotion:width===1440?"no-preference":"reduce",isMobile:width<=390,hasTouch:width<=390});
  const p=await c.newPage();
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text())});
  await p.addInitScript(()=>{
   window.revealedTitles=[];
   const animate=Element.prototype.animate;
   Element.prototype.animate=function(frames,options){if(this.classList.contains("reveal-title")) window.revealedTitles.push(this.id);return animate.call(this,frames,options)};
  });
  a.equal((await p.goto(url+(width===390?"/en":"/"),{waitUntil:"domcontentloaded",timeout:45000})).status(),200);
  await p.addStyleTag({content:"nextjs-portal { display:none!important }"});
  await p.evaluate(()=>document.fonts.ready);
  a.equal(await p.locator("h1").getAttribute("aria-label"),"Imam Mahmuda");
  a.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,"No overflow at "+width);
  await p.waitForFunction(()=>document.querySelector(".portrait-image")?.naturalWidth>0);
  a.equal(await p.locator('img[src*="foto-profil"], img[src*="proyek-1"]').count(),0);
  if(width===1440) {
   const motion=await p.locator(".cover-name-line > span").first().evaluate(el=>{
    const anim=el.getAnimations()[0] || el.animate([],1);
    if(anim.animationName!=="cover-type"){
     el.style.animation="none";getComputedStyle(el).transform;el.style.animation="";
    }
    const effect=el.getAnimations()[0];effect.pause();effect.currentTime=0;
    const start=getComputedStyle(el).transform;
    effect.currentTime=270;const mid=getComputedStyle(el).transform;
    effect.finish();return {start,mid,end:getComputedStyle(el).transform};
   });
   a.notEqual(motion.start,motion.mid);a.notEqual(motion.mid,motion.end);
   console.log("Text animation sampled",motion);
   await p.screenshot({path:path.join(out,"editorial-cover-desktop.png"),animations:"disabled"});
   await p.locator("#work-stories-title").scrollIntoViewIfNeeded();
   await p.waitForFunction(()=>window.revealedTitles.includes("work-stories-title"));
   await p.locator("#portofolio").screenshot({path:path.join(out,"editorial-featured-projects.png"),animations:"disabled"});
   await p.getByRole("button",{name:"Uji dengan skenario nyata"}).click();
   await p.getByRole("heading",{name:"Uji dengan skenario nyata"}).waitFor();
   a.match(await p.locator("#practice-example").innerText(),/48 skenario/);
   await p.locator("#approach").screenshot({path:path.join(out,"editorial-process.png"),animations:"disabled"});
   await p.getByRole("button",{name:"UI/UX",exact:true}).click();
   a.ok(await p.locator(".work-row").count()<8);
   const axe=path.join(process.cwd(),"node_modules/axe-core/axe.min.js");
   if(fs.existsSync(axe)){await p.addScriptTag({path:axe}); const issues=await p.evaluate(async ()=>(await window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}})).violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)})));console.log("Axe",JSON.stringify(issues));a.deepEqual(issues,[]);}
   desktop=c;
  } else {
   a.equal(await p.locator(".cover-name-line > span").first().evaluate(el=>getComputedStyle(el).animationName),"none");
   if(width===390){
    await p.screenshot({path:path.join(out,"editorial-cover-mobile.png"),animations:"disabled"});
    await p.getByRole("combobox",{name:"Choose a project"}).selectOption("tourism-bi-platform");
    a.match(await p.locator("#work-preview-title").innerText(),/Tourism/);
    await p.getByRole("button",{name:"Test concrete scenarios"}).click();
    a.match(await p.locator("#practice-example").innerText(),/48 black-box/);
   }
   await c.close();
  }
  a.deepEqual(errors,[]);
  console.log("Width passed",width);
 }
 await desktop.close();
 } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
