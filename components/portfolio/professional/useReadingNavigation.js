import {useGSAP} from "@gsap/react";
import {gsap} from "gsap";
import {Flip} from "gsap/Flip";
import {ScrollTrigger} from "gsap/ScrollTrigger";

gsap.registerPlugin(Flip);
const key="professional-transition";
const address=()=>location.pathname+location.search;
function read(){
  try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;}
}
function remember(value){
  try{sessionStorage.setItem(key,JSON.stringify(value));}catch{}
}

// A navigation may cross documents. Carry only geometry, route and scroll position.
function rectangle(node){
  if(!node)return;
  const {top,left,width,height}=node.getBoundingClientRect();
  if(width && height && top<innerHeight && top+height>0)return {top,left,width,height};
}

function arrive(root,rect,selector){
  const target=root.querySelector(selector);
  if(!rect || !target || !rectangle(target))return;
  const source=document.createElement("div");
  Object.assign(source.style,{position:"fixed",visibility:"hidden",top:rect.top+"px",left:rect.left+"px",
    width:rect.width+"px",height:rect.height+"px"});
  document.body.appendChild(source);
  const from=Flip.fit(target,source,{scale:true,getVars:true});
  source.remove();
  if(!from)return;
  root.dataset.flip="true";
  gsap.from(target,{...from,duration:.48,ease:"power3.out",clearProps:"transform"});
}

export function useReadingNavigation(scope,slug,preview){
  useGSAP(()=>{
    const root=scope.current;
    root.setAttribute("data-enhanced","true");
    const motion=()=>!matchMedia("(prefers-reduced-motion:reduce)").matches;
    const language=root.querySelector(".folio-lang");
    function languageAnchor(){if(language)language.hash=location.hash;}
    languageAnchor();
    const nav=root.querySelector(".pro-head nav");
    const bar=nav?.querySelector(".section-indicator");
    function indicator(){
      const selected=nav.querySelector("[aria-current]");
      gsap.to(bar,{x:selected?.offsetLeft || 0,scaleX:selected?.offsetWidth || 0,opacity:selected?1:0,
        duration:motion()?.22:0,ease:"power2.out",overwrite:true});
    }
    const observer=new MutationObserver(indicator);
    const resize=new ResizeObserver(indicator);
    if(bar){
      observer.observe(nav,{subtree:true,attributes:true,attributeFilter:["aria-current"]});
      resize.observe(nav);
      indicator();
    }
    const stored=preview?null:read();
    const same=stored && stored.width===innerWidth && stored.height===innerHeight;
    const entering=stored?.to===address() && stored.at>Date.now()-12000;
    if(entering && motion() && same && !location.hash){
      if(slug)arrive(root,stored.rect,".case-overview .study-demo");
      gsap.from(root.querySelector("main"),{opacity:.75,duration:.24,ease:"power2.out",clearProps:"opacity"});
    }
    let frame;
    function restore(){
      if(slug)return;
      let target;
      try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return;}
      const back=performance.getEntriesByType("navigation")[0]?.type==="back_forward";
      const returning=same && stored.from===address() && (back || (stored.work && target?.id===stored.work));
      if(!target && !returning)return;
      if(target?.matches(".pro-skill"))target.open=true;
      frame=requestAnimationFrame(()=>{
        ScrollTrigger.refresh();
        const row=returning && stored.work?document.getElementById(stored.work):target;
        if(returning)window.scrollTo({top:stored.y,behavior:"instant"});
        else if(row?.matches(".pro-work")){
          const pin=ScrollTrigger.getAll().find(t=>t.pin===row.closest(".pro-stage"));
          if(pin){
            const ratio=Number(row.dataset.example)/(row.parentElement.children.length-1);
            window.scrollTo({top:pin.start+ratio*(pin.end-pin.start),behavior:"instant"});
          }else row.scrollIntoView({block:"center",behavior:"instant"});
        }else row?.scrollIntoView({behavior:"instant"});
        if(row?.matches(".pro-work")){
          ScrollTrigger.update();
          row.setAttribute("data-returning","");
          row.focus({preventScroll:true});
          row.removeAttribute("data-returning");
          if(returning && motion() && !back)arrive(root,stored.backRect,innerWidth<=720?"#projects .pro-work:focus .pro-cover":"#projects .preview-frame");
        }
      });
    }
    restore();
    function rememberPage(event){
      if(preview || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0)return;
      const link=event.target.closest("a");
      if(!link || link.origin!==location.origin || link.target || link.hasAttribute("download"))return;
      if(link.matches("[data-return-work]")){
        const record=read();
        if(record?.to===address())remember({...record,backRect:rectangle(root.querySelector(".study-demo"))});
        return;
      }
      if(!link.pathname.includes("/projects/") || !link.search.includes("view=professional"))return;
      const row=Array.from(root.querySelectorAll(".pro-work")).find(n=>n.pathname===link.pathname);
      const previous=read();
      const fromWork=link.closest("#projects");
      const image=fromWork && (innerWidth<=720?row?.querySelector(".pro-cover"):
        root.querySelector("#projects .pro-preview")?.pathname===link.pathname?root.querySelector("#projects .preview-frame"):null);
      remember({from:address(),to:link.pathname+link.search,at:Date.now(),width:innerWidth,height:innerHeight,
        y:scrollY,work:fromWork?row?.id:null,rect:rectangle(image) || (slug?rectangle(root.querySelector(".study-demo")):null),
        backRect:previous?.to===link.pathname+link.search?previous.backRect:null});
    }
    const shift=event=>{
      if(!event.target.closest(".pro-skill summary") || !motion() || !event.detail)return;
      const rows=root.querySelectorAll(".pro-skill summary");
      const state=Flip.getState(rows);
      frame=requestAnimationFrame(()=>Flip.from(state,{duration:.24,ease:"power2.out",simple:true}));
    };
    root.addEventListener("click",rememberPage);
    root.addEventListener("click",shift);
    window.addEventListener("hashchange",languageAnchor);
    return ()=>{
      root.removeAttribute("data-enhanced");
      root.removeAttribute("data-flip");
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      if(bar)gsap.killTweensOf(bar);
      root.removeEventListener("click",rememberPage);
      root.removeEventListener("click",shift);
      window.removeEventListener("hashchange",languageAnchor);
    };
  },{scope,dependencies:[slug,preview],revertOnUpdate:true});
}
