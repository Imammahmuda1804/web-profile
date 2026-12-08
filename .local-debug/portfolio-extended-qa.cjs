const {chromium}=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path'),fs=require('node:fs');
const preferred='C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed';
const folder=fs.existsSync(preferred)?preferred:path.join(os.tmpdir(),'imam-portfolio-visuals');fs.mkdirSync(folder,{recursive:true});
const origin='http://127.0.0.1:3000';
(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']});
try {
 const [desktop,mobile,reduced]=await Promise.all([
  b.newPage({viewport:{width:1440,height:900},colorScheme:'light'}),
  b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,colorScheme:'light'}),
  b.newPage({viewport:{width:320,height:760},reducedMotion:'reduce',colorScheme:'dark'}),
 ]);
 const errors=[];for(const p of [desktop,mobile,reduced]){p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});}
 const run=async(p,url)=>{const response=await p.goto(origin+url,{waitUntil:'networkidle'});assert.equal(response.status(),200);await p.addStyleTag({content:'nextjs-portal{display:none!important}'});await p.evaluate(()=>document.fonts.ready);};
 const screenshot=async (locator,name)=>{await locator.screenshot({path:path.join(folder,name+'.png')});};
 const readyImage=(p,selector)=>p.waitForFunction(s=>{const el=document.querySelector(s);return el?.complete&&el.naturalWidth>0;},selector);
 await Promise.all([
  (async()=>{
   await run(desktop,'/');
   assert.equal(await desktop.getByRole('button',{name:'Lanyard'}).getAttribute('aria-pressed'),'false');
   assert.equal(await desktop.locator('.cover canvas').count(),0);
   await readyImage(desktop,'.portrait-layer img');
   const transform=()=>desktop.locator('.portrait-layer img').last().evaluate(x=>getComputedStyle(x).translate);
   const before=await transform();await desktop.evaluate(()=>scrollTo({top:430,behavior:"instant"}));await desktop.waitForFunction(initial=>getComputedStyle(document.querySelector(".portrait-layer img")).translate!==initial,before);
   await desktop.evaluate(()=>scrollTo(0,0));
   await desktop.getByRole('button',{name:'Lanyard'}).click();
   await desktop.locator('[data-lanyard=interactive]').waitFor({timeout:25000});
   await desktop.waitForTimeout(2100);
   await screenshot(desktop.locator('.portrait-display'),'extended-lanyard');
   await desktop.getByRole('button',{name:'Potret latar krem'}).click();
   await desktop.locator('.cover-lanyard').waitFor({state:'detached'});
   await run(desktop,'/projects/tourism-bi-platform');
   await readyImage(desktop,'.case-hero-image img');
   await screenshot(desktop.locator('.case-overview'),'extended-case-overview');
   for(const [name,id] of [['Bandingkan destinasi','comparison'],['Baca sentimen','sentiment'],['Jelajahi topik','topics']]) {
    await desktop.getByRole('button',{name,exact:true}).click();
    assert.equal(await desktop.locator('.ranah-screen').getAttribute('data-screen'),id);
    await readyImage(desktop,'.ranah-screen-layer[data-active=true] img');
    await desktop.waitForTimeout(210);
    await screenshot(desktop.locator('.ranah-desk'),'extended-demo-'+id);
   }
   for(const [i,label] of ['Ulasan masuk','Analisis teks','Sajikan ringkasan'].entries()) {
    await desktop.getByRole('button',{name:label}).click();assert.equal(await desktop.locator('.pipeline-board').getAttribute('data-stage'),String(i));
   }
   await desktop.getByRole('button',{name:'Analisis teks'}).click();await desktop.waitForTimeout(280);
   await screenshot(desktop.locator('.pipeline-board'),'extended-pipeline');
   assert.equal(await desktop.evaluate(()=>document.documentElement.scrollWidth),1440);
  })(),
  (async()=>{
   await run(mobile,'/');
   await mobile.getByRole('button',{name:'Lanyard'}).tap();
   assert.equal(await mobile.locator('.cover-lanyard').getAttribute('data-lanyard'),'still');
   await mobile.getByRole('button',{name:'Pemasaran Digital',exact:true}).tap();
   const sheet=mobile.locator('.certificate-sheet-front');await sheet.scrollIntoViewIfNeeded();
   const client=await mobile.context().newCDPSession(mobile);
   const r=await sheet.boundingBox();
   const y=Math.round(r.y+r.height/2),x=Math.round(r.x+r.width*.71);
   const touch=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
   await touch('touchStart',[{x,y}]);for(let i=1;i<=9;i++)await touch('touchMove',[{x:x-i*13,y}]);await touch('touchEnd',[]);
   await mobile.waitForFunction(()=>document.querySelector('.certificate-sheet-front').dataset.sheet==='appendix');
   await mobile.getByRole('button',{name:'Perbesar sertifikat'}).tap();
   await mobile.locator('dialog[open]').waitFor();
   await readyImage(mobile,'.certificate-zoom-sheet img');
   await mobile.getByRole('button',{name:'Perbesar dokumen'}).tap();
   assert.equal(await mobile.getByRole('button',{name:'Atur ulang pembesaran'}).innerText(),'150%');
   await mobile.getByRole('button',{name:'Atur ulang pembesaran'}).tap();
   const v=await mobile.locator('.certificate-zoom-viewport').boundingBox();
   const cx=Math.round(v.x+v.width/2),cy=Math.round(v.y+v.height/2);
   const pinch=(d)=>[{x:cx-d,y:cy,id:1},{x:cx+d,y:cy,id:2}];
   await touch('touchStart',pinch(30));for(let i=1;i<=12;i++)await touch('touchMove',pinch(30+i*4));await touch('touchEnd',[]);
   assert.ok(Number.parseInt(await mobile.getByRole('button',{name:'Atur ulang pembesaran'}).innerText())>=225);
   await screenshot(mobile.locator('dialog[open]'),'extended-mobile-certificate');
   await mobile.getByRole('button',{name:'Tutup pratinjau'}).tap();await mobile.locator('dialog[open]').waitFor({state:'hidden'});
   assert.equal(await mobile.evaluate(()=>document.activeElement.textContent.trim()),'Perbesar sertifikat');
   await run(mobile,'/projects/tourism-bi-platform');
   await mobile.getByRole('button',{name:'Baca sentimen'}).tap();await readyImage(mobile,'.ranah-screen-layer[data-active=true] img');
   await screenshot(mobile.locator('.ranah-desk'),'extended-mobile-demo');
   assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  })(),
  (async()=>{
   await run(reduced,'/en/projects/tourism-bi-platform');
   assert.equal(await reduced.locator('[data-case-line]').first().evaluate(el=>el.getAnimations().length),0);
   await reduced.getByRole('button',{name:'Explore topics'}).press('Enter');
   assert.equal(await reduced.locator('.ranah-screen').getAttribute('data-screen'),'topics');
   await reduced.getByRole('button',{name:'Display results'}).press('Enter');
   assert.equal(await reduced.locator('.pipeline-board').getAttribute('data-stage'),'2');
   assert.equal(await reduced.evaluate(()=>document.documentElement.scrollWidth),320);
  })(),
 ]);
 assert.deepEqual(errors,[]);console.log('Desktop WebGL lanyard, scroll transforms, 3 product screens, 3 data stages, mobile swipe/pinch, reduced motion & EN keyboard all passed. Screenshots: '+folder);
}finally{await b.close()}})().then(()=>process.exit(0),error=>{console.error(error);process.exit(1)});


