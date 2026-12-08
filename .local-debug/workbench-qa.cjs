const {chromium}=require("C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const fs=require("fs"),os=require("os"),path=require("path"),assert=require("node:assert/strict");
const artifact="C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed";
const origin="http://127.0.0.1:3000";
const one=process.argv[2]==="first";
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage","--no-proxy-server"]});
 try {
 const p=await b.newPage({viewport:{width:1440,height:900},colorScheme:"light"});
 const errors=[];
 p.on("console",m=>{if(m.type()==="error"){errors.push(m.text());console.log("console",m.text().slice(0,220))}});
 p.on("pageerror",e=>{errors.push(e.message);console.log("pageerror",e.message)});
 const hit=await p.goto(origin,{waitUntil:"load",timeout:45000});assert.equal(hit.status(),200);
 await p.addStyleTag({content:"nextjs-portal {display:none!important}"});
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForFunction(()=>document.querySelector(".portrait-image")?.naturalWidth>0);
 await p.screenshot({path:artifact+"/polish-home-desktop.png",animations:"disabled"});
 await p.locator(".workbench").scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>document.querySelector(".workbench")?.dataset.renderer==="webgl",null,{timeout:25000});
 await p.getByRole("button",{name:"Jeda gerak"}).click();
 const lab=p.locator(".workbench");
 const titles=["Petakan kebutuhan","Bangun fitur","Uji alur utama"];
 for(let i=0;i<titles.length;i++){
   await p.getByRole("button",{name:titles[i],exact:true}).press("Enter");
   await p.waitForFunction(i=>document.querySelector(".workbench").dataset.phase===String(i),i);
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await p.locator(".workbench-visual").screenshot({path:path.join(os.tmpdir(),"imam-workbench-"+i+".png")});
   await lab.screenshot({path:artifact+"/polish-laptop-"+i+".png"});
 }
 console.log("WebGL loaded and all three phases render");
 await p.getByRole("button",{name:"Lanjutkan gerak"}).click();
 const pos=await p.locator(".practice-track").evaluate(el=>({top:el.getBoundingClientRect().top+scrollY,height:el.offsetHeight}));
 const read=()=>lab.getAttribute("data-phase");
 for(const d of [10,440,710,70]){
   await p.evaluate(y=>scrollTo(0,y),pos.top+d-180);
   await p.waitForTimeout(340);
   console.log("Scroll",d,"=>",await read());
 }
 assert.deepEqual(errors,[]);
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
