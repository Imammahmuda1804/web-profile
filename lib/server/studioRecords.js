import "server-only";
import { dayKey } from "../publication.mjs";
import { withPrivateProjects } from "./portfolioRepository";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultPortfolioData } from "@/data/portfolio";
import { mergePortfolio, validatePortfolio } from "@/lib/portfolioSchema.mjs";

// Local testing never adds traffic to a published studio.
export const localTraffic=process.env.NODE_ENV==="development";
const folder=path.join(process.cwd(),"studio",".local");
const statsPath=path.join(folder,"visits.json");
let writes=Promise.resolve();
async function localCounts() {
  try {return JSON.parse(await readFile(statsPath,"utf8"));}
  catch(error){if(error.code==="ENOENT") return {};throw error;}
}

export function recordLocal(key) {
  key=dayKey()+"/"+key;
  writes=writes.catch(()=>{}).then(async()=>{
    await mkdir(folder,{recursive:true});
    const counts=await localCounts();
    counts[key]=(counts[key] || 0)+1;
    await writeFile(statsPath+".tmp",JSON.stringify(counts));
    await rename(statsPath+".tmp",statsPath);
  });
  return writes;
}

export async function readCounts(client) {
  if(localTraffic) return localCounts();
  const counts={};
  // Daily rows can exceed the API page limit even on a small portfolio.
  for(let offset=0;;offset+=500){
    const {data,error}=await client.from("studio_counts").select("target,opens")
      .order("target").range(offset,offset+499);
    if(missing(error)) return (await counterRow(client))?.data || {};
    if(error) throw error;
    for(const item of data)counts[item.target]=item.opens;
    if(data.length<500)return counts;
  }
}

const missing=error=>["PGRST205","42P01"].includes(error?.code);
async function counterRow(client){
  const {data,error}=await client.from("portfolio_data").select("revision,data").eq("id","studio-counts").maybeSingle();
  if(error)throw error;
  return data;
}

// On older installations the RLS policy only exposes id=main. Compare revisions
// so two near-simultaneous requests cannot overwrite one another's count.
export async function recordRemote(client,key){
  key=dayKey()+"/"+key;
  const {error}=await client.rpc("record_studio_open",{object_id:key,project_id:null});
  if(!error)return;
  if(!["PGRST202","42883"].includes(error.code))throw error;
  for(let attempt=0;attempt<5;attempt++){
    const row=await counterRow(client);
    const counts=row?.data || {};
    const value={data:{...counts,[key]:(counts[key] || 0)+1},revision:crypto.randomUUID(),updated_at:new Date().toISOString()};
    const table=client.from("portfolio_data");
    const operation=row?table.update(value).eq("id","studio-counts").eq("revision",row.revision):table.insert({...value,id:"studio-counts"});
    const {data,error}=await operation.select("revision").maybeSingle();
    if(error && error.code!=="23505")throw error;
    if(data)return;
  }
  throw Error("Concurrent studio visits");
}

const archive=client=>client.storage.from("studio-history");
async function archived(client){
  const {data,error}=await archive(client).list("revisions",{limit:10,sortBy:{column:"created_at",order:"desc"}});
  if(error){
    if(error.message?.toLowerCase().includes("bucket not found"))return null;
    throw error;
  }
  return data.filter(f=>/^[0-9a-f-]{36}\.json$/i.test(f.name)).map(f=>({revision:f.name.slice(0,-5),archived_at:f.created_at}));
}
async function download(client,revision){
  const {data,error}=await archive(client).download("revisions/"+revision+".json");
  if(error)throw error;
  return JSON.parse(await data.text());
}
export async function restoreVersion(client,revision){
  const {data,error}=await client.from("studio_versions").select("data").eq("revision",revision).maybeSingle();
  if(missing(error)){
    if(!(await archived(client))?.slice(0,8).some(v=>v.revision===revision))return null;
    return download(client,revision);
  }
  if(error)throw error;
  return withPrivateProjects(client,data?.data,revision);
}

export async function history(client,full=false,previous) {
  const {data,error}=await client.from("studio_versions")
    .select(full?"revision,archived_at,data":"revision,archived_at").order("archived_at",{ascending:false}).limit(8);
  let rows=data;
  if(missing(error)){
    const list=await archived(client);
    if(!list)return null;
    if(!full)return list.slice(0,8);
    if(previous?.revision && !list.some(v=>v.revision===previous.revision)){
      const {error:failure}=await archive(client).upload("revisions/"+previous.revision+".json",JSON.stringify(previous.portfolio),{contentType:"application/json"});
      if(failure && Number(failure.statusCode)!==409)throw failure;
    }
    const old=list.filter(v=>v.revision!==previous?.revision);
    rows=await Promise.all(old.map(async v=>({data:await download(client,v.revision)})));
    if(old.length>7)await archive(client).remove(old.slice(7).map(v=>"revisions/"+v.revision+".json"));
  }else if(error)throw error;
  if(!full)return rows;
  const documents=await Promise.all(rows.map(row=>withPrivateProjects(client,row.data,row.revision)));
  return documents.map(doc=>validatePortfolio(mergePortfolio(defaultPortfolioData,doc)).data).filter(Boolean);
}
