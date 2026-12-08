const {chromium}=require("C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const a=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const target="http://127.0.0.1:3000";
const files="C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed";
const cases=[
 {w:1440,h:900,lang:"id",noFont:true,spacing:true},
 {w:1024,h:768,lang:"id",noFont:true,spacing:true},
 {w:820,h:1100,lang:"id"},{w:768,h:980,lang:"id"},
 {w:390,h:844,lang:"en",dark:true},{w:320,h:760,lang:"id",noFont:true},
];
const loadImage=(p,selector)=>p.waitForFunction(s=>{const el=document.querySelector(s);return el?.complete&&el.naturalWidth>0},selector);
(async()=>{
 const b=await chromium.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true,args:["--disable-webgl","--no-proxy-server"]});
 try{
 await Promise.all(cases.map(async ({w,h,lang,noFont,spacing,dark})=>{
  const p=await b.newPage({viewport:{width:w,height:h},colorScheme:dark?"dark":"light",reducedMotion:"reduce",hasTouch:w<500});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  if(noFont)await p.route(/\.woff2($|\?)/,r=>r.abort());
  a.equal((await p.goto(target+(lang==="en"?"/en":"/"),{waitUntil:"networkidle",timeout:45000})).status(),200);
  await p.addStyleTag({content:"nextjs-portal{display:none!important}"+(spacing?".cover-name { letter-spacing: .12em!important; line-height: 1.23!important; }":"")});
  await p.evaluate(()=>document.fonts.ready);
  await loadImage(p,".portrait-image"); await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await p.waitForFunction(()=>!!document.querySelector("h1").style.getPropertyValue("--title-fit"));
  const measure=await p.evaluate(()=>{
   const h=document.querySelector("#hero-name"), box=h.getBoundingClientRect();
   const data=[...h.querySelectorAll("[data-hero-word]")].map(word=>{
    const range=document.createRange(); range.selectNodeContents(word);
    const rects=Array.from(range.getClientRects());
    return [word.textContent,rects.length,Math.max(...rects.map(r=>r.right)),box.right,getComputedStyle(word).transform];
   });return {data, width:document.documentElement.scrollWidth};
  });
  a.equal(measure.width,w);
  for(const [word,lines,right,limit,transform] of measure.data){
   a.equal(lines,1,w+" "+word+" split");
   a.ok(right<=limit+1,w+" "+word+" clips "+right+" "+limit);
   a.ok(transform==="none"||transform==="matrix(1, 0, 0, 1, 0, 0)");
  }
  a.equal(await p.locator("#hero-name").getAttribute("aria-label"),"Imam Mahmuda");
  if(w<=390){
   for(const section of [".work-explorer",".certificate-deck-grid"]){const cols=await p.locator(section).evaluate(el=>getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);a.equal(cols,1,w+" "+section)}
  }
  if(w===390){
   await p.screenshot({path:files+"/polish-home-mobile.png"});
   await p.getByRole("button",{name:"Blue studio portrait"}).tap();
   await p.waitForFunction(()=>document.querySelector(".portrait-image")?.src.includes("imam-blue"));
   await p.locator("#project-index").scrollIntoViewIfNeeded();
   await p.evaluate(()=>{const el=document.querySelector("#project-index");window.scrollTo(0,scrollY+el.getBoundingClientRect().top-70)});
   await p.waitForFunction(()=>!!document.querySelector('a[href="#portofolio"][aria-current="location"]'));
   await p.getByRole("combobox",{name:"Choose a project"}).selectOption("lms-pt-inovindo");
   a.match(await p.locator("#work-preview-title").innerText(),/Learning Management/);
   await p.getByRole("button",{name:"Digital Marketing",exact:true}).tap();
   await p.locator(".certificate-stage").press("ArrowRight");
   a.equal(await p.locator(".certificate-sheet-front").getAttribute("data-sheet"),"appendix");
   await p.getByRole("button",{name:"Enlarge certificate"}).tap();
   a.equal(await p.locator("dialog[open]").count(),1);
   await p.keyboard.press("Escape");
   a.equal(await p.locator("dialog[open]").count(),0);
   await p.locator(".workbench").scrollIntoViewIfNeeded();
   a.equal(await p.locator(".workbench canvas").count(),0);
   await p.getByRole("button",{name:"Test the main flows"}).tap();
   await loadImage(p,".workbench-still");
   a.match(await p.locator(".workbench-still").getAttribute("src"),/ranah-en-2\.webp/);
   await p.locator(".workbench").screenshot({path:files+"/polish-workbench-mobile.png"});
   if(fs.existsSync(path.join(process.cwd(),"node_modules/axe-core/axe.min.js"))){
    await p.addScriptTag({path:path.join(process.cwd(),"node_modules/axe-core/axe.min.js")});
    const issues=await p.evaluate(async ()=>(await window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}})).violations.map(({id,nodes})=>({id,elements:nodes.map(n=>n.target)})));
    console.log("Axe mobile",JSON.stringify(issues));a.deepEqual(issues,[]);
   }
  }
  a.deepEqual(errors,[]);
  console.log(w+"px passed"+(noFont?" without local fonts":"")+(spacing?" + custom spacing":""));
  await p.close();
 }));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

