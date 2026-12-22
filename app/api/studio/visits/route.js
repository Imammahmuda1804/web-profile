import { eventKey } from "@/lib/studioEvents.mjs";
import { createPortfolioClient, getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { localTraffic, recordLocal, recordRemote } from "@/lib/server/studioRecords";

export async function POST(request) {
  if(request.headers.get("sec-fetch-site")!=="same-origin" || request.headers.get("content-type")!=="application/json"
    || !(Number(request.headers.get("content-length"))>0 && Number(request.headers.get("content-length"))<=1536))
    return new Response(null,{status:400});
  try {
    const key=await eventKey(await request.json().catch(()=>null),getPublicPortfolio);
    if(!key)return new Response(null,{status:400});
    if(localTraffic) await recordLocal(key);
    else {
      const client=createPortfolioClient();
      if(client)await recordRemote(client,key);
    }
    return new Response(null,{status:204});
  } catch {return new Response(null,{status:503});}
}
