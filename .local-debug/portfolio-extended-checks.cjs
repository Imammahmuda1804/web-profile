const {chromium}=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const a=require('node:assert/strict'),path=require('node:path');
const exe='C:/Program Files/Google/Chrome/Application/chrome.exe'; const host='http://127.0.0.1:3000';
const artifact='C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed';
const axe=async(p)=>{await p.addScriptTag({path:path.join(process.cwd(),'node_modules/axe-core/axe.min.js')});return p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(({id,nodes})=>[id,nodes.map(x=>x.target)]));};
const flags=['--no-proxy-server','--disable-dev-shm-usage'];
async function drag(){const b=await chromium.launch({headless:true,executablePath:exe,args:[...flags,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1440,height:900},colorScheme:'light'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(host,{waitUntil:'networkidle'});await p.getByRole('button',{name:'Lanyard'}).click();const display=p.locator('.portrait-display');await p.locator('[data-lanyard=interactive]').waitFor();
 const box=await p.locator('.cover-lanyard-live canvas').boundingBox();
 let hit;
 for(const v of [.59,.64,.69,.74,.54,.49,.79]){const x=box.x+box.width/2,y=box.y+box.height*v;await p.mouse.move(x,y);await p.waitForTimeout(65);if(await p.evaluate(()=>document.body.style.cursor)==='grab'){hit={x,y};break;}}
 a.ok(hit,'Pointer must find the 3D card');
 await p.mouse.down();await p.mouse.move(hit.x+68,hit.y+21,{steps:7});await p.waitForFunction(()=>document.body.style.cursor==='grabbing');
 await display.screenshot({path:path.join(artifact,'extended-lanyard-drag.png')});
 await p.mouse.up();await p.waitForFunction(()=>document.body.style.cursor!=='grabbing');
 a.deepEqual(errors,[]);console.log('Physical lanyard drag & release passed');
}finally{await b.close()}}
async function responsive(){const b=await chromium.launch({headless:true,executablePath:exe,args:[...flags,'--disable-webgl']});try{
 for(const width of [1440,1024,768,390,320]) {
  const mobile=width<500;
  const p=await b.newPage({viewport:{width,height:mobile?844:900},reducedMotion:width===320?'reduce':'no-preference',colorScheme:mobile?'dark':'light',hasTouch:mobile,isMobile:mobile});
  a.equal((await p.goto(host+(mobile?'/en':'')+'/projects/tourism-bi-platform',{waitUntil:'networkidle'})).status(),200);
  a.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  await p.locator('.ranah-demo').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await p.waitForFunction(()=>document.querySelector('.ranah-screen-layer[data-active=true] img').naturalWidth>0);
  const s=await p.locator('.ranah-screen-layer[data-active=true] .ranah-screen-capture').boundingBox();a.ok(s.width>210&&s.height>110,JSON.stringify(s));
  if(width===1440) {const v=await axe(p);console.log('Axe case',JSON.stringify(v));a.deepEqual(v,[]);}
  if(width===390){
   await p.goto(host+'/en',{waitUntil:'networkidle'});await p.getByRole('button',{name:'Lanyard'}).click();a.equal(await p.locator('.cover-lanyard').getAttribute('data-lanyard'),'still');
   await p.getByRole('button',{name:'Enlarge certificate'}).click();await p.locator('dialog[open]').waitFor();
   const v=await axe(p);console.log('Axe certificate',JSON.stringify(v));a.deepEqual(v,[]);
   await p.keyboard.press('Escape');await p.locator('dialog[open]').waitFor({state:'hidden'});
  }
  console.log('Case layout '+width+'px passed');await p.close();
 }
}finally{await b.close()}}
responsive().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});

