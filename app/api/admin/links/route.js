import { request as head } from "node:https";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";
import { createPortfolioClient, loadPortfolio } from "@/lib/server/portfolioRepository";
import { publicAddress, publishedLinks, linkState } from "@/lib/linkReport.mjs";

async function check(value,signal){
  const url=new URL(value);
  if(url.protocol!=="https:" || url.port || url.username || url.password || isIP(url.hostname) ||
     !url.hostname.includes(".") || url.hostname.endsWith(".local"))return 0;
  const {address}=await lookup(url.hostname,{family:4});
  if(!publicAddress(address) || signal.aborted)return 0;
  return new Promise(resolve=>{
    const req=head({method:"HEAD",hostname:address,servername:url.hostname,agent:false,signal,
      path:url.pathname+url.search,headers:{Host:url.hostname}},res=>{
      res.resume();
      resolve(res.statusCode);
    });
    req.on("error",()=>resolve(0));
    req.end();
  });
}

export async function POST(request){
  if(!await verifyAdminToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value))
    return Response.json({error:"Silakan masuk kembali."},{status:401});
  if(request.headers.get("sec-fetch-site")!=="same-origin")return new Response(null,{status:403});
  const start=Number(request.nextUrl.searchParams.get("start"));
  if(!Number.isSafeInteger(start) || start<0)return new Response(null,{status:400});
  try{
    const {portfolio}=await loadPortfolio(createPortfolioClient());
    const links=publishedLinks(portfolio);
    const batch=links.slice(start,start+5);
    const signal=AbortSignal.timeout(4800);
    const timeout=new Promise(resolve=>signal.addEventListener("abort",()=>resolve(0),{once:true}));
    const items=await Promise.all(batch.map(async item=>{
      const code=await Promise.race([check(item.url,signal).catch(()=>0),timeout]);
      return {...item,code,state:linkState(code)};
    }));
    return Response.json({items,total:links.length});
  }catch{
    return Response.json({error:"Daftar tautan terbit belum bisa dimuat."},{status:503});
  }
}
