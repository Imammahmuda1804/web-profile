const {chromium}=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');const a=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');const {loadEnvConfig}=require('@next/env');loadEnvConfig(process.cwd(),true);
const base='http://127.0.0.1:3000',out='C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed';
const rows=p=>p.locator('.cms-featured-row').evaluateAll(els=>els.map(x=>x.dataset.project));
const axe=async(p)=>{await p.addScriptTag({path:path.join(process.cwd(),'node_modules/axe-core/axe.min.js')});return p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)})));};
const blockPortals=p=>p.addStyleTag({content:'nextjs-portal{display:none!important}'});
(async()=>{const {defaultPortfolioData}=await import('../data/portfolio.js');const {validatePortfolio}=await import('../lib/portfolioSchema.mjs');const {featuredProjects}=await import('../lib/featuredProjects.mjs');const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-proxy-server']});
try{
 const live=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light'});
 const login=await live.request.post(base+'/api/admin/login',{data:{password:process.env.ADMIN_PASSWORD}});a.equal(login.status(),200);
 const remote=await live.request.get(base+'/api/admin/portfolio');a.equal(remote.status(),200);const {portfolio}=await remote.json();
 const cookies=await live.cookies();a.ok(cookies.some(({name})=>name==='imam_admin_session'));
 const publicPage=await live.newPage();a.equal((await publicPage.goto(base+'/',{waitUntil:'domcontentloaded'})).status(),200);
 const actual=await publicPage.locator('#portofolio .work-story').evaluateAll(elements=>elements.map(el=>el.dataset.project));
 a.deepEqual(actual,featuredProjects(portfolio.projects,portfolio.featuredProjectSlugs).map(p=>p.slug));await publicPage.close();
 console.log('Live CMS login, load, and published homepage order passed');
 const mainData=validatePortfolio(defaultPortfolioData).data;
 async function createCase(viewport,colorScheme){const ctx=await browser.newContext({viewport,colorScheme,reducedMotion:'reduce'});await ctx.addCookies(cookies);let current={portfolio:structuredClone(mainData),revision:crypto.randomUUID()};let writes=0;const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/api/admin/portfolio',async route=>{const method=route.request().method();if(method==='GET'){return route.fulfill({json:current});}a.equal(method,'PUT');const input=route.request().postDataJSON();a.equal(input.revision,current.revision);const valid=validatePortfolio(input.portfolio);if(!valid.success)return route.fulfill({status:400,json:{error:'Validasi draf gagal.'}});writes++;current={portfolio:valid.data,revision:crypto.randomUUID()};return route.fulfill({json:current});});a.equal((await p.goto(base+'/admin',{waitUntil:'networkidle'})).status(),200);await blockPortals(p);await p.getByLabel('Headline',{exact:true}).waitFor();return {p,errors,getCurrent:()=>current,getWrites:()=>writes};}
 const desktop=await createCase({width:1440,height:900},'light');const p=desktop.p;
 const section=name=>p.getByRole('navigation',{name:'Bagian editor'}).getByRole('button',{name,exact:true}).click();
 await section('Proyek Pilihan');a.deepEqual(await rows(p),['tourism-bi-platform','lms-pt-inovindo']);
 await p.getByLabel('Tambahkan dari daftar proyek').selectOption('kpr-housing-platform');await p.getByRole('button',{name:'Tambahkan',exact:true}).click();
 const item=p.locator('.cms-featured-row[data-project="kpr-housing-platform"]');await item.getByRole('button',{name:/^Naikkan/}).press('Enter');await item.getByRole('button',{name:/^Naikkan/}).press('Enter');
 a.deepEqual(await rows(p),['kpr-housing-platform','tourism-bi-platform','lms-pt-inovindo']);a.equal(desktop.getWrites(),0);
 const hasInitial=await axe(p);console.log('Axe featured desktop',JSON.stringify(hasInitial));a.deepEqual(hasInitial,[]);
 await p.screenshot({path:path.join(out,'cms-editor-featured-desktop.png'),fullPage:true});
 await p.getByRole('button',{name:'Publikasikan perubahan',exact:true}).click();await p.getByText('Perubahan dipublikasikan.',{exact:true}).waitFor();
 a.deepEqual(desktop.getCurrent().portfolio.featuredProjectSlugs,['kpr-housing-platform','tourism-bi-platform','lms-pt-inovindo']);
 await p.reload({waitUntil:'networkidle'});await blockPortals(p);await p.getByLabel('Headline',{exact:true}).waitFor();await section('Proyek Pilihan');a.deepEqual(await rows(p),['kpr-housing-platform','tourism-bi-platform','lms-pt-inovindo']);
 await item.locator('.cms-featured-name button').click();await p.getByRole('heading',{name:'Proyek',exact:true}).waitFor();
 await p.getByRole('button',{name:'Tandai sebagai proyek pilihan'}).press('Enter');a.equal(await p.getByRole('button',{name:'Tandai sebagai proyek pilihan'}).getAttribute('aria-pressed'),'false');
 const search=p.getByRole('searchbox',{name:'Cari judul proyek'});await search.fill('KPR');a.equal(await p.locator('.cms-directory-list li').count(),1);
 await search.fill('tidak pernah cocok 7834');await p.getByText('Tidak ada proyek yang cocok dengan filter.').waitFor();await search.clear();
 await p.getByRole('group',{name:'Filter daftar proyek'}).getByRole('button',{name:/^Pilihan/}).click();a.equal(await p.locator('.cms-directory-list li').count(),2);
 await p.getByRole('button',{name:'Tambah proyek',exact:true}).click();const title=p.getByLabel('Judul proyek',{exact:true});await title.fill('Proyek uji lokal');
 await p.getByRole('button',{name:'Tandai sebagai proyek pilihan'}).click();await p.getByText('Belum dipublikasikan',{exact:true}).waitFor();
 await p.screenshot({path:path.join(out,'cms-editor-project-desktop.png'),fullPage:false});
 p.once('dialog',d=>d.accept());await p.getByRole('button',{name:'Buang draf',exact:true}).click();await p.getByText('Draf dibuang.',{exact:true}).waitFor();
 await section('Proyek Pilihan');a.deepEqual(await rows(p),['kpr-housing-platform','tourism-bi-platform','lms-pt-inovindo']);
 while((await rows(p)).length)await p.locator('.cms-featured-row').last().getByRole('button',{name:/^Lepas/}).click();
 await p.getByText(/Saat daftar kosong dipublikasikan/).waitFor();await p.getByRole('button',{name:'Publikasikan perubahan',exact:true}).click();await p.getByText('Perubahan dipublikasikan.',{exact:true}).waitFor();a.deepEqual(desktop.getCurrent().portfolio.featuredProjectSlugs,[]); await section("Pengalaman"); const records=p.locator(".cms-record-toggle"); a.ok(await records.count()>1); await records.nth(1).press("Enter"); a.equal(await records.nth(1).getAttribute("aria-expanded"),"true"); a.equal(await records.nth(0).getAttribute("aria-expanded"),"false"); await p.getByRole("button",{name:"Tambah",exact:true}).click(); a.equal(await records.nth(0).getAttribute("aria-expanded"),"true"); a.deepEqual(desktop.errors,[]);
 for(const [width,mode] of [[390,'dark'],[320,'light']]){
   const mobile=await createCase({width,height:844},mode);const m=mobile.p;await m.locator('#cms-section-picker').selectOption('featuredProjectSlugs');a.equal(await m.evaluate(()=>document.documentElement.scrollWidth),width);const issues=await axe(m);console.log('Axe CMS',width,JSON.stringify(issues));a.deepEqual(issues,[]);await m.screenshot({path:path.join(out,`cms-editor-featured-${width}-${mode}.png`),fullPage:true});
   await m.locator('#cms-section-picker').selectOption('projects');await m.getByRole('searchbox').waitFor();a.equal(await m.evaluate(()=>document.documentElement.scrollWidth),width);a.deepEqual(mobile.errors,[]);await m.context().close();
 }
 console.log('Mock storage browser verified: add, reorder, publish, reload, edit, search, filter, discard, empty selection, mobile layout');
}finally{await browser.close()}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});


