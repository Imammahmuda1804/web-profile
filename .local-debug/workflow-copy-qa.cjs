const {chromium}=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');const a=require('node:assert/strict'),fs=require('node:fs');const base='http://127.0.0.1:3000';
const copy={id:{url:'/',title:'Cara saya bekerja',steps:['Petakan kebutuhan','Rancang dan bangun','Uji dan perbaiki'],group:'Tahap kerja'},en:{url:'/en',title:'How I work',steps:['Map requirements','Design and build','Test and improve'],group:'Workflow stages'}};
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-proxy-server','--disable-webgl']});try{const projects=new Map();for(const [lang,info] of Object.entries(copy)){
 const p=await b.newPage({viewport:{width:lang==='id'?390:1440,height:900},reducedMotion:'reduce'});let errors=[];p.on('pageerror',err=>errors.push(err.message));a.equal((await p.goto(base+info.url,{waitUntil:'networkidle'})).status(),200);
 const view=p.locator('#approach');await view.getByRole('heading',{name:info.title,exact:true}).waitFor();a.deepEqual(await view.getByRole('heading',{level:3}).allTextContents(),info.steps);a.doesNotMatch((await view.locator('.editorial-lede,.practice-description').allTextContents()).join(' '),/Ranah Insight|48 skenario|48 scenarios|Flutter|NestJS/);
 const group=view.getByRole('group',{name:info.group});for(const [index,label] of info.steps.entries()){
  await group.getByRole('button',{name:label,exact:true}).press('Enter');const img=view.locator('.workbench-still');a.equal(await img.getAttribute('src'),`/images/workbench/workflow-${lang}-${index}.webp`);
  await img.scrollIntoViewIfNeeded();await p.waitForFunction(src=>{const img=document.querySelector('.workbench-still');return img.src.endsWith(src)&&img.complete&&img.naturalWidth>0;},`workflow-${lang}-${index}.webp`);
  a.equal(await view.locator('.workbench').getAttribute('data-renderer'),'still');
 }
 for(const href of await view.locator('.practice-step a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))) {
  const [url,hash]=href.split('#');if(!projects.has(url)){const response=await p.request.get(base+url);a.equal(response.status(),200);projects.set(url,await response.text());}a.ok(projects.get(url).includes(`id="${hash}"`),`Missing example: ${href}`);
 }
 a.deepEqual(errors,[]);await p.close();console.log(lang+' workflow and 3 fallback images verified');
}}finally{await b.close();}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
