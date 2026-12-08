const {chromium}=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'), path=require('node:path'), os=require('node:os');const sharp=require('sharp');
const base='http://127.0.0.1:3000';
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-proxy-server','--disable-extensions']});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'light'});
  const issues=[];page.on('pageerror',e=>issues.push(e.message));page.on('console',msg=>{if(/tree hydrated|hydration failed/i.test(msg.text()))issues.push(msg.text());});
  await page.addInitScript(()=>{window.textTiming=[];window.textFrames=[];const deadline=performance.now()+3500;function sample(){const nodes=[...document.querySelectorAll('[data-hero-word]')];if(nodes.length){const found=nodes.map(n=>n.getAnimations().flatMap(a=>{const timing=a.effect.getTiming();return Number.isFinite(timing.duration)?[{duration:timing.duration,delay:timing.delay}]:[]}));if(found.some(a=>a.length)){window.textTiming=found;window.textFrames.push(nodes.map(n=>Number(getComputedStyle(n).opacity)));}}if(performance.now()<deadline)requestAnimationFrame(sample);}requestAnimationFrame(sample);});
  assert.equal((await page.goto(base,{waitUntil:'domcontentloaded'})).status(),200);
  await page.waitForFunction(()=>window.textTiming.length>=2&&window.textTiming.every(list=>list.some(a=>a.duration*1>=1200)));
  const timings=await page.evaluate(()=>window.textTiming);

  const display=page.locator('.cover-studio .portrait-display');
  const beam=page.locator('.portrait-ambient-beam');
  await page.waitForFunction(()=>document.querySelector('.portrait-ambient')?.dataset.playing==='true');
  await page.waitForFunction(()=>[...document.querySelectorAll('[data-hero-word]')].every(el=>Number(getComputedStyle(el).opacity)>.99));
  await page.waitForFunction(()=>{const img=document.querySelector('.portrait-image');return img?.complete&&img.naturalWidth>0;});
  const textFrames=await page.evaluate(()=>window.textFrames); assert.ok(textFrames.some(([first,second])=>first>second+.12),JSON.stringify(textFrames.slice(0,30)));
  const start=await beam.evaluate(e=>e.getAnimations()[0].currentTime);
  await page.waitForFunction(t=>document.querySelector('.portrait-ambient-beam')?.getAnimations()[0]?.currentTime>t+400,start);
  await page.getByRole('button',{name:'Jeda cahaya potret'}).press('Enter');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.portrait-ambient-beam')).animationPlayState==='paused');
  await beam.evaluate(e=>e.getAnimations()[0].currentTime=1000);const first=await display.screenshot();
  await beam.evaluate(e=>e.getAnimations()[0].currentTime=6800);const second=await display.screenshot();
  const [a,b]=await Promise.all([sharp(first).raw().toBuffer({resolveWithObject:true}),sharp(second).raw().toBuffer({resolveWithObject:true})]);
  assert.deepEqual(a.info,b.info);const {width,height,channels}=a.info;let changed=0,center=0;for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*channels;if(Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2])>12){changed++;if(x>20&&y>20&&x<width-20&&y<height-20)center++;}}
  assert.ok(changed>=150,`Frame visually unchanged (${changed})`);assert.equal(center,0,'Light crossed into portrait');
  await page.screenshot({path:path.join(os.tmpdir(),'imam-cover-ambient-preview.png')});
  await page.getByRole('button',{name:'Lanjutkan cahaya potret'}).press('Enter');
  await beam.evaluate(e=>e.getAnimations()[0].currentTime=10930);
  await page.waitForFunction(()=>document.querySelector('.portrait-ambient-beam').getAnimations()[0].currentTime>11200);
  await page.locator('#about').evaluate(e=>e.scrollIntoView({behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('.portrait-ambient')?.dataset.playing==='false');
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('.portrait-ambient')?.dataset.playing==='true');
  assert.deepEqual(issues,[]);
  for(const [width,reduced] of [[390,'no-preference'],[320,'reduce']]){
   const p=await browser.newPage({viewport:{width,height:844},reducedMotion:reduced,hasTouch:true});
   assert.equal((await p.goto(base+'/en',{waitUntil:'networkidle'})).status(),200);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   if(reduced==='reduce'){
     assert.equal(await p.locator('.portrait-ambient-beam').evaluate(e=>e.getAnimations().length),0);
     assert.equal(await p.getByRole('button',{name:'Pause portrait light'}).isVisible(),false);
     assert.equal(await p.locator('[data-hero-word]').first().evaluate(e=>getComputedStyle(e).opacity),'1');
   } else {
     await p.getByRole('button',{name:'Pause portrait light'}).tap();
     assert.equal(await p.locator('.portrait-ambient-beam').evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
   }
   await p.close();
  }
  console.log(JSON.stringify({timings,edgePixelsChanged:changed,centerPixelsChanged:center,verified:['loop after entrance','keyboard and touch pause','offscreen pause','320px reduced motion','no hydration warnings']}));
 } finally {await browser.close()}
})().then(()=>process.exit(0),error=>{console.error(error);process.exit(1)});

