const {chromium}=require("C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const {spawnSync}=require("node:child_process"),os=require("node:os"),path=require("node:path"),fs=require("node:fs"),a=require("node:assert/strict");
const dest="C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed";
const cache=fs.mkdtempSync(path.join(os.tmpdir(),"imam-ranah-preview-"));
(async()=>{
 const b=await chromium.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true,args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-proxy-server"]});
 try{
  const p=await b.newPage({viewport:{width:1440,height:900},colorScheme:"light"});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  a.equal((await p.goto("http://127.0.0.1:3000/",{waitUntil:"networkidle",timeout:45000})).status(),200);
  await p.addStyleTag({content:"nextjs-portal{display:none!important}"});
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForFunction(()=>document.querySelector(".portrait-image")?.naturalWidth>0);
  await p.locator("#hero-name").evaluate(h=>{h.getAnimations({subtree:true}).forEach(a=>a.finish())});
  await p.screenshot({path:dest+"/polish-home-desktop.png"});
  await p.locator("#portofolio").scrollIntoViewIfNeeded();
  await p.waitForFunction(()=>document.querySelector(".work-story-screen img")?.naturalWidth>0);
  await p.addStyleTag({content:"header {visibility:hidden}"}); await p.locator("#portofolio").screenshot({path:dest+"/polish-featured-projects.png",animations:"disabled"}); await p.addStyleTag({content:"header {visibility:visible}"});
  await p.locator(".workbench").scrollIntoViewIfNeeded();
  await p.waitForFunction(()=>document.querySelector(".workbench").dataset.renderer==="webgl");
  const track=await p.locator(".practice-track").evaluate(el=>({top:scrollY+el.getBoundingClientRect().top,height:el.offsetHeight,vh:innerHeight}));
  const yStart=track.top-track.vh*.20;
  const distance=track.height-track.vh*.68;
  const selected=[];
  for(let i=0;i<=42;i++){
    const progress=i<=28?i/28:1-(i-28)/14;
    await p.evaluate(y=>scrollTo(0,y),Math.round(yStart+distance*progress));
    await p.waitForTimeout(49);
    selected.push(await p.locator(".workbench").getAttribute("data-phase"));
    await p.locator(".workbench").screenshot({path:path.join(cache,"frame-"+String(i).padStart(3,"0")+".png")});
  }
  a.ok(selected.includes("0")&&selected.includes("1")&&selected.includes("2"));
  a.equal(selected[0],"0");a.equal(selected[42],"0");
  await p.getByRole("button",{name:"Jeda gerak"}).click();
  for(const [i,label] of ["Petakan kebutuhan","Bangun fitur","Uji alur utama"].entries()){
   await p.getByRole("button",{name:label,exact:true}).press("Enter");
   await p.waitForFunction(i=>document.querySelector(".workbench").dataset.phase===String(i),i);
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await p.locator(".workbench").screenshot({path:dest+"/polish-laptop-"+i+".png"});
  }
  a.deepEqual(errors,[]);
 }finally{await b.close()}
 const result=spawnSync("ffmpeg.exe",["-hide_banner","-loglevel","error","-y","-framerate","18","-i",path.join(cache,"frame-%03d.png"),"-vf","scale=720:-2,tpad=stop_mode=clone:stop_duration=.65","-c:v","libx264","-pix_fmt","yuv420p","-movflags","+faststart",dest+"/polish-scroll-workbench.mp4"],{text:true,windowsHide:true});
 if(result.status!==0)throw Error(result.error?.message||result.stderr);
 console.log("Captured forward and reverse scroll, live 3D stages, no page errors.");
})().catch(e=>{console.error(e);process.exitCode=1});

