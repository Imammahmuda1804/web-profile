import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

gsap.registerPlugin(useGSAP);

// Native anchors, details and scrolling still work before hydration and without motion.
export function useReadingMotion(scope,slug){
  useGSAP(()=>{
    const root=scope.current;
    const mm=gsap.matchMedia();
    const progress=root.querySelector(".reading-progress");
    const file=root.querySelector(".case-study");
    mm.add("(prefers-reduced-motion: no-preference)",ctx=>{
      const intro=root.querySelectorAll(".pro-bio h1, .pro-opening, .pro-actions, .case-hero-copy, .pro-portrait, .case-overview .study-demo");
      if(intro.length && window.scrollY<30)gsap.from(intro,{y:14,opacity:.65,duration:.52,stagger:.05,ease:"power3.out",clearProps:"transform,opacity"});
      const reveal=new IntersectionObserver(ctx.add(null,entries=>{
        for(const {target,isIntersecting} of entries){
          if(!isIntersecting)continue;
          reveal.unobserve(target);
          gsap.from(target,{y:12,opacity:.65,duration:.42,ease:"power2.out",clearProps:"transform,opacity"});
        }
      }),{rootMargin:"0px 0px -5% 0px"});
      root.querySelectorAll(".pro-section h2, .pro-job, .pro-document, .pro-skill").forEach(row=>reveal.observe(row));
      const open=ctx.add(null,event=>{
        if(!event.target.open)return;
        const body=event.target.querySelector(":scope > .block-content, :scope > div");
        if(body)gsap.fromTo(body,{y:-6,opacity:.45},{y:0,opacity:1,duration:.25,ease:"power2.out",overwrite:true,clearProps:"transform,opacity"});
      });
      root.addEventListener("toggle",open,true);
      const loaded=ctx.add(null,event=>{
        if(event.target.matches?.(".demo-frame img,.pro-preview img"))
          gsap.fromTo(event.target,{y:6,opacity:.65},{y:0,opacity:1,duration:.32,ease:"power2.out",overwrite:true,clearProps:"transform,opacity"});
      });
      root.addEventListener("load",loaded,true);
      const switchGroup=ctx.add(null,event=>{
        if(!event.target.closest(".case-filters button[aria-pressed=false]"))return;
        const panel=root.querySelector("#case-more");
        if(panel)gsap.fromTo(panel,{y:6,opacity:.65},{y:0,opacity:1,duration:.24,ease:"power2.out",overwrite:true,clearProps:"transform,opacity"});
      });
      root.addEventListener("click",switchGroup);
      return ()=>{
        reveal.disconnect();
        root.removeEventListener("click",switchGroup);
        root.removeEventListener("toggle",open,true);
        root.removeEventListener("load",loaded,true);
      };
    });
    if(progress && file){
      mm.add({motion:"(prefers-reduced-motion: no-preference)",reduce:"(prefers-reduced-motion: reduce)"},ctx=>{
        const update=ctx.conditions.motion?gsap.quickTo(progress,"scaleX",{duration:.22,ease:"power2.out"}):gsap.quickSetter(progress,"scaleX");
        function measure(){
          const rect=file.getBoundingClientRect();
          const viewport=window.innerHeight;
          update(rect.height<=viewport?1:gsap.utils.clamp(0,1,(80-rect.top)/(rect.height-viewport+80)));
        }
        const observer=new ResizeObserver(measure);
        observer.observe(file);
        window.addEventListener("scroll",measure,{passive:true});
        window.addEventListener("resize",measure);
        measure();
        return ()=>{
          observer.disconnect();
          window.removeEventListener("scroll",measure);
          window.removeEventListener("resize",measure);
        };
      });
    }
    return ()=>mm.revert();
  },{scope,dependencies:[slug],revertOnUpdate:true});
}

export function usePreviewMotion(scope,index){
  useGSAP(()=>{
    const node=scope.current;
    const active=node.querySelector('[data-example="'+index+'"]');
    if(!active)return;
    const mm=gsap.matchMedia();
    mm.add("(min-width: 721px) and (prefers-reduced-motion: no-preference)",()=>{
      const arrow=active.querySelector(".pro-work-name svg");
      const caption=node.querySelector(".preview-caption");
      if(arrow)gsap.to(arrow,{x:3,y:-3,duration:.22,ease:"power2.out"});
      if(caption)gsap.from(caption,{opacity:.4,x:-10,ease:"power3.out",duration:.32,clearProps:"transform,opacity"});
    });
    return ()=>mm.revert();
  },{scope,dependencies:[index],revertOnUpdate:true});
}
