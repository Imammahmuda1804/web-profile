const {chromium}=require("C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const sharp=require("../node_modules/sharp"), fs=require("fs"), path=require("path"),assert=require("node:assert/strict");
const artifact="C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed";
const out=path.join(process.cwd(),"public/images/workbench");
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-proxy-server"]});
 try {
  for(const lang of ["id","en"]){
   const p=await browser.newPage({viewport:{width:1440,height:900},colorScheme:"light",reducedMotion:"no-preference"});
   const route="http://127.0.0.1:3000"+(lang==="en"?"/en":"/");
   assert.equal((await p.goto(route,{waitUntil:"load",timeout:45000})).status(),200);
   const stage=p.locator(".workbench");
   await stage.scrollIntoViewIfNeeded();
   await p.waitForFunction(()=>document.querySelector(".workbench").dataset.renderer==="webgl");
   await p.getByRole("button",{name:lang==="en"?"Pause motion":"Jeda gerak"}).click(); await p.waitForFunction(()=>Number(getComputedStyle(document.querySelector(".workbench-canvas")).opacity)>.99);
   await p.addStyleTag({content:"nextjs-portal,.editorial-nav {display:none!important}"});
   for(let i=0;i<3;i++){
    await p.locator(".workbench-stages button").nth(i).press("Enter");
    await p.waitForFunction(i=>document.querySelector(".workbench").dataset.phase===String(i),i);
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
    if(lang==="id") await stage.screenshot({path:artifact+"/workflow-laptop-"+i+".png"});
    const style=await p.addStyleTag({content:"html,body,.practice,.workbench,.workbench-visual {background: transparent!important} .workbench-light {display:none!important}"});
    const pixels=await p.locator(".workbench-visual").screenshot({omitBackground:true});
    await style.evaluate(el=>el.remove());
    const target=path.join(out,"workflow-"+lang+"-"+i+".webp");
    const {size}=await sharp(pixels).resize({width:760,withoutEnlargement:true}).webp({quality:87,effort:6}).toFile(target);
    console.log(lang,i,size);
   }
   await p.close();
  }
 }finally{await browser.close()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});

