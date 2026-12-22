import { visibleCvs } from "./cv.mjs";
import { stopIds } from "./studioTour.mjs";

// Only published keys and fixed actions become counters. No URL, email or visitor ID.
export async function eventKey(event,read) {
  if(!event || typeof event!=="object")return null;
  const {target,slug,action}=event;
  if(!stopIds.includes(target) && target!=="home")return null;
  if(action==="exit")return "exit/"+target;
  if(action==="email" || action==="linkedin" || action==="copy")return "contact/"+action;
  if(action==="tour")return "tour/"+target;
  if(action==="download" || action==="focus"){
    if(typeof slug!=="string" || !slug || slug.length>250)return null;
    const rows=visibleCvs((await read()).profile);
    return rows.some(row=>String(row.id)===slug)?action+"/"+slug:null;
  }
  if(action===undefined && slug===undefined)return target;
  if(![undefined,"demo","simulation","site","github"].includes(action) || typeof slug!=="string" ||
    slug.length>100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))return null;
  return (await read()).projects.some(p=>p.slug===slug)?(action || "project")+"/"+slug:null;
}
