const http=require('node:http'), assert=require('node:assert/strict'), crypto=require('node:crypto'), fs=require('node:fs'), path=require('node:path');
const {chromium}=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fixtureKey='sb_secret_'+crypto.randomBytes(24).toString('hex');
const fixturePassword=crypto.randomBytes(20).toString('hex');
const artifact='C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed';
let row, attempted=0, uploaded=false;
const fixture=http.createServer(async (req,res)=>{const url=new URL(req.url,'http://127.0.0.1');const data=[];for await(const chunk of req)data.push(chunk);const buffer=Buffer.concat(data);function respond(code,value){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(value));}
 if(url.pathname==='/rest/v1/rpc/record_portfolio_login_attempt'&&req.method==='POST'){assert.equal(req.headers.apikey,fixtureKey);attempted++;return respond(200,true);}
 if(url.pathname==='/rest/v1/portfolio_login_attempts'&&req.method==='DELETE'){assert.equal(req.headers.apikey,fixtureKey);return respond(200,[]);}
 if(url.pathname==='/rest/v1/portfolio_data'){
  if(req.method==='GET')return respond(200,row?[row]:[]);
  if(req.method==='POST'){assert.equal(req.headers.apikey,fixtureKey);row=JSON.parse(buffer.toString());return respond(201,[{revision:row.revision}]);}
  if(req.method==='PATCH'){assert.equal(req.headers.apikey,fixtureKey);row={...row,...JSON.parse(buffer.toString())};return respond(200,[{revision:row.revision}]);}
 }
 if(url.pathname.startsWith('/storage/v1/object/')&&req.method==='POST'){assert.equal(req.headers.apikey,fixtureKey);assert.ok(buffer.length>100);uploaded=true;return respond(200,{Key:'test-object'});}
 return respond(404,{message:'Unexpected fixture route'});
});
const listen=(server)=>new Promise((resolve,reject)=>{server.on('error',reject);server.listen(0,'127.0.0.1',()=>resolve(server.address().port));});
(async()=>{
 const fixturePort=await listen(fixture);
 Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:`http://127.0.0.1:${fixturePort}`,NEXT_PUBLIC_SUPABASE_ANON_KEY:'fixture-anon',SUPABASE_SECRET_KEY:fixtureKey,SUPABASE_SERVICE_ROLE_KEY:'',ADMIN_PASSWORD:fixturePassword,ADMIN_SESSION_SECRET:crypto.randomBytes(32).toString('hex')});
 const port=3188;
 const next=require('next')({dev:true,hostname:'127.0.0.1',port,webpack:true,conf:{distDir:'.local-debug/admin-fixture-next',agentRules:false,experimental:{agentUpgrade:false}}});
 await next.prepare();
 const local=http.createServer(next.getRequestHandler());await new Promise((resolve,reject)=>{local.on('error',reject);local.listen(port,'127.0.0.1',resolve);});
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-proxy-server']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'reduce'});
  const base=`http://127.0.0.1:${port}`;
  const response=await p.goto(base+'/admin/login',{waitUntil:'networkidle',timeout:60000});assert.equal(response.status(),200);
  assert.equal((await (await p.request.get(base+'/api/admin/login')).json()).configured,true);
  const input=p.getByLabel('Kata sandi',{exact:true});await input.waitFor();
  await p.addStyleTag({content:'nextjs-portal{display:none!important}'});
  await p.screenshot({path:path.join(artifact,'cms-login-configured.png')});
  await p.addScriptTag({path:path.join(process.cwd(),'node_modules/axe-core/axe.min.js')});
  const issues=await p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(x=>x.id));assert.deepEqual(issues,[]);
  await p.getByRole('button',{name:'Tampilkan kata sandi'}).press('Enter');assert.equal(await input.getAttribute('type'),'text');
  await p.getByRole('button',{name:'Tampilkan kata sandi'}).press('Enter');assert.equal(await input.getAttribute('type'),'password');
  await input.fill('wrong-fixture-password');await input.press('Enter');await p.getByRole('alert').getByText('Password salah.').waitFor();
  await input.fill(fixturePassword);await input.press('Enter');await p.waitForURL(base+'/admin');
  const headline=p.getByLabel('Headline',{exact:true});await headline.waitFor();await headline.fill('Perubahan uji CMS');
  await p.getByRole('button',{name:'Simpan perubahan'}).click();await p.getByRole('status').getByText('Perubahan dipublikasikan.').waitFor();
  assert.equal(row.data.profile.headline,'Perubahan uji CMS');assert.equal(attempted,2);
  const photo=fs.readFileSync('public/images/portraits/imam-blue.webp');
  const upload=await p.request.post(base+'/api/admin/images',{multipart:{file:{name:'fixture.webp',mimeType:'image/webp',buffer:photo}}});assert.equal(upload.status(),201);assert.ok(uploaded);
  await p.getByRole('button',{name:'Keluar'}).click();await p.waitForURL(base+'/admin/login');assert.equal((await p.request.get(base+'/api/admin/portfolio')).status(),401);
  console.log('Isolated integration passed: password visibility, invalid password, login, load, save, upload and logout. Axe login: 0 violations.');
 }finally{await b.close();local.close();fixture.close()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
