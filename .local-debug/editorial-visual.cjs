const {chromium}=require("C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{spawnSync}=require("node:child_process");
const output="C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed";
const frames=fs.mkdtempSync(path.join(os.tmpdir(),"imam-cover-frames-"));
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",args:["--disable-gpu","--no-proxy-server"]});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:"light",reducedMotion:"no-preference"});
  await page.goto("http://127.0.0.1:3000/",{waitUntil:"load",timeout:45000});
  await page.addStyleTag({content:"nextjs-portal { display:none!important }"});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>document.querySelector(".portrait-image")?.naturalWidth>0);
  await page.evaluate(()=>{
    const elements=[...document.querySelectorAll(".cover-name-line > span, .cover-introduction")];
    elements.forEach(el=>{el.style.animationName="none";getComputedStyle(el).animationName;el.style.animationName=""});
    window.coverRecording=elements.map(el=>el.getAnimations()[0]);
    if(window.coverRecording.some(a=>!a))throw Error("Cover animation not present");
    window.coverRecording.forEach(a=>{a.pause();a.currentTime=0});
  });
  for(let i=0;i<22;i++){
   await page.evaluate(ms=>window.coverRecording.forEach(a=>{a.currentTime=ms}),i*40);
   await page.screenshot({path:path.join(frames,"frame-"+String(i).padStart(3,"0")+".png")});
  }
  const mobile=await browser.newPage({viewport:{width:390,height:844},colorScheme:"dark",reducedMotion:"reduce",isMobile:true,hasTouch:true});
  await mobile.goto("http://127.0.0.1:3000/en",{waitUntil:"load",timeout:45000});
  await mobile.addStyleTag({content:"nextjs-portal { display:none!important }"});
  await mobile.evaluate(()=>document.fonts.ready);
  await mobile.waitForFunction(()=>document.querySelector(".portrait-image")?.naturalWidth>0);
  await mobile.screenshot({path:path.join(output,"editorial-cover-mobile.png")});
 }finally{await browser.close()}
 const result=spawnSync("ffmpeg.exe",["-hide_banner","-loglevel","error","-y","-framerate","25","-i",path.join(frames,"frame-%03d.png"),"-vf","scale=960:-2,tpad=stop_mode=clone:stop_duration=0.75","-c:v","libx264","-pix_fmt","yuv420p","-movflags","+faststart",path.join(output,"editorial-text-reveal.mp4")],{text:true,encoding:"utf8",windowsHide:true});
 if(result.status!==0)throw Error(result.error?.message||result.stderr||"Unable to encode cover animation");
 console.log("Recorded cover animation from the running site");
})().catch(e=>{console.error(e);process.exitCode=1});
