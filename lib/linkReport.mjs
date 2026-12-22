export function publishedLinks({projects,certifications,socialLinks}){
  const links=new Map();
  function add(url,title){
    if(/^https?:\/\//i.test(url) && !links.has(url))links.set(url,{url,title});
  }
  for(const p of projects){
    if(p.draft)continue;
    add(p.links?.demo ?? p.websiteUrl,p.title+" · Demo");
    add(p.links?.repo ?? p.githubUrl,p.title+" · Repositori");
    add(p.links?.backend,p.title+" · Backend");
    add(p.links?.figma ?? p.figmaUrl,p.title+" · Figma");
  }
  for(const c of certifications)add(c.certificateUrl,c.name);
  for(const s of socialLinks)add(s.href,s.name);
  return [...links.values()];
}

// The checker only dials a public IPv4 address. It never follows redirects.
export function publicAddress(ip){
  const parts=ip.split(".");
  if(parts.length!==4 || parts.some(x=>!/^\d{1,3}$/.test(x) || Number(x)>255))return false;
  const [a,b,c]=parts.map(Number);
  return a>0 && a<224 && a!==10 && a!==127 &&
    !(a===100 && b>=64 && b<=127) && !(a===169 && b===254) &&
    !(a===172 && b>=16 && b<=31) && !(a===192 && (b===168 || b===0 || b===88 && c===99)) &&
    !(a===198 && (b===18 || b===19 || b===51 && c===100)) && !(a===203 && b===0 && c===113);
}

export function linkState(code){
  return code===404 || code===410?"missing":code>=200 && code<300?"ok":code>=300 && code<400?"redirect":"unknown";
}
