const http=require('node:http'), assert=require('node:assert/strict'), crypto=require('node:crypto'), fs=require('node:fs'), path=require('node:path');
const {chromium}=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fixtureKey='sb_secret_'+crypto.randomBytes(24).toString('hex');
const fixturePassword=crypto.randomBytes(20).toString('hex');
const artifact='C:/Users/Acer/.codex/visualizations/2026/12/08/01a254b6-f846-7bb3-8e68-4c4b5cb7c1ed';
let row, attempted=0, uploaded=false, missingRpc=false;
const fixture=http.createServer(async (req,res)=>{const url=new URL(req.url,'http://127.0.0.1');const data=[];for await(const chunk of req)data.push(chunk);const buffer=Buffer.concat(data);function respond(code,value){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(value));}
 if(url.pathname==='/rest/v1/rpc/record_portfolio_login_attempt'&&req.method==='POST'){assert.equal(req.headers.apikey,fixtureKey);if(missingRpc)return respond(404,{code:"PGRST202",message:"Missing test RPC"});attempted++;return respond(200,true);}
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
 Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:`http://127.0.0.1:${fixturePort}`,NEXT_PUBLIC_SUPABASE_ANON_KEY:'fixture-anon',SUPABASE_SECRET_KEY:fixtureKey,SUPABASE_SERVICE_ROLE_KEY:'',ADMIN_PASSWORD:fixturePassword,ADMIN_SESSION_SECRET:crypto.randomBytes(32).toString('hex'),NODE_ENV:'development'});
 const {NextRequest}=require('next/server');
 const [login,editor,images,logout]=await Promise.all(['login','portfolio','images','logout'].map(route=>import(`../app/api/admin/${route}/route.js`)));
 const response=await login.GET();assert.equal((await response.json()).configured,true);
 const request=(route,{method='GET',body,headers={}}={})=>new NextRequest(`http://localhost/api/admin/${route}`,{method,body,headers});
 const loginRequest=(pass)=>request('login',{method:'POST',body:JSON.stringify({password:pass}),headers:{'Content-Type':'application/json'}});
 try{
   assert.equal((await editor.GET(request('portfolio'))).status,401);
   missingRpc=true;const preflight=await login.POST(loginRequest(fixturePassword));assert.equal(preflight.status,503);assert.match((await preflight.json()).error,/migrasi CMS/);missingRpc=false;assert.equal((await login.POST(loginRequest('incorrect'))).status,401);
   const logged=await login.POST(loginRequest(fixturePassword));assert.equal(logged.status,200);
   const headers={cookie:logged.headers.get('set-cookie').split(';')[0]};
   const loaded=await editor.GET(request('portfolio',{headers}));assert.equal(loaded.status,200);
   const current=await loaded.json();current.portfolio.profile.headline='Perubahan uji CMS'; current.portfolio.featuredProjectSlugs=['kpr-housing-platform','tourism-bi-platform'];
   const updated=await editor.PUT(request('portfolio',{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(current)}));assert.equal(updated.status,200);
   assert.equal(row.data.profile.headline,'Perubahan uji CMS'); assert.deepEqual(row.data.featuredProjectSlugs,current.portfolio.featuredProjectSlugs); const reloaded=await editor.GET(request('portfolio',{headers})); assert.deepEqual((await reloaded.json()).portfolio.featuredProjectSlugs,current.portfolio.featuredProjectSlugs);assert.equal(attempted,2);
   const file=new Blob([fs.readFileSync('public/images/portraits/imam-blue.webp')],{type:'image/webp'});
   const body=new FormData();body.set('file',file,'fixture.webp');
   const upload=await images.POST(request('images',{method:'POST',headers,body}));assert.equal(upload.status,201);assert.ok(uploaded);
   const signedOut=await logout.POST();assert.match(signedOut.headers.get('set-cookie'),/Max-Age=0/);
   console.log('Isolated route integration passed: unauthorized, invalid password, login cookie, load, save, upload and logout.');
 }finally{fixture.close()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});


