import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

gsap.registerPlugin(useGSAP,ScrollTrigger,SplitText,DrawSVGPlugin);

// Keep the accessible text intact when GSAP replaces glyphs for an entrance.
function rollingTitle(node,trigger){
  const split=SplitText.create(node,{type:"chars",tag:"span",smartWrap:!node.closest(".pro-email"),charsClass:"rolling-letter"});
  return gsap.fromTo(split.chars,
    {yPercent:35,rotationX:-38,transformPerspective:550,transformOrigin:"50% 85%"},
    {yPercent:0,rotationX:0,duration:.38,stagger:{amount:.18},ease:"power2.out",
      scrollTrigger:{trigger:trigger.trigger,start:"top 99%",once:true}});
}

// Each reveal is measured from a stationary container. The rows of a long
// CMS collection get their own distance so the first one never waits for the last.
function readingSequence(root,wide){
  const find=selector=>root.querySelector(selector);
  const nodes=selector=>root.querySelectorAll(selector);
  const distance=wide?64:28;
  const scroll=(trigger,start="top 96%",end="top 60%")=>({
    trigger,start:"clamp("+start+")",end:"clamp("+end+")",scrub:true,
  });
  function enter(selector,from,start,end){
    nodes(selector).forEach(node=>{
      gsap.fromTo(node,from,{
        ...(from.clipPath?{clipPath:"inset(0% 0% 0% 0% round 14px)"}:{}),
        ...(from.scale?{scale:1}:{}),...(from.opacity!==undefined?{opacity:1}:{}),
        x:0,y:0,ease:"power1.out",scrollTrigger:scroll(node,start,end)
      });
    });
  }
  const lift={y:wide?22:14};
  const hero=find(".pro-hero");
  if(hero){
    const portrait=find(".pro-portrait img");
    const leave=gsap.timeline({defaults:{ease:"none",duration:1},scrollTrigger:scroll(hero,"top top","bottom top")});
    leave.to(find(".pro-signature"),{y:wide?-120:-36,rotation:wide?-3:-1,transformOrigin:"left bottom"},0)
      .to(find(".pro-portrait"),{y:wide?38:0,scale:wide?.9:.96,rotation:wide?2:0,transformOrigin:"center 40%"},0);
    if(portrait)leave.to(portrait,{scale:wide?1.23:1.14,yPercent:wide?10:6},0);
  }

  nodes(".pro-section:not(#projects) h2, #cv h2").forEach(title=>{
    rollingTitle(title,scroll(title,"top 98%","top 66%"));
  });
  if(wide){
    nodes("#skills .pro-preview").forEach(node=>gsap.fromTo(node,{
      clipPath:"inset(12% 100% 12% 0% round 14px)"},{clipPath:"inset(0% 0% 0% 0% round 14px)",ease:"power1.inOut",
      scrollTrigger:scroll(node.parentElement,"top 94%","top 48%")
    }));
  }else{
    nodes(".pro-cover").forEach(cover=>{
      gsap.timeline({scrollTrigger:scroll(cover,"top 96%","top 59%")})
        .fromTo(cover,{clipPath:"inset(10% 50% 10% 50% round 14px)"},{clipPath:"inset(0% 0% 0% 0% round 14px)",duration:.76,ease:"power2.inOut"},0)
        .fromTo(cover.querySelector("img"),{scale:1.18},{scale:1,duration:1,ease:"power1.out"},0);
    });
  }

  const line=find(".pro-history-line");
  if(line)gsap.from(line,{scaleY:0,ease:"none",scrollTrigger:scroll(line.parentElement,"top 78%","bottom 59%")});
  nodes(".pro-job").forEach((job,i)=>{
    const dir=i%2?1:-1;
    const copy=job.querySelector(":scope > div"),photo=job.querySelector(":scope > a");
    gsap.timeline({scrollTrigger:scroll(job,"top 96%","top 55%")})
      .fromTo(job.querySelector(".pro-job-dot"),{scale:0},{scale:1,duration:.42,ease:"back.out(2)"},.14)
      .fromTo(copy.children,{y:16,x:dir*distance*.32},
        {y:0,x:0,duration:.6,stagger:{amount:.32},ease:"power2.out"},0);
    if(photo){
      const reveal=gsap.timeline({scrollTrigger:scroll(wide?job:photo,"top 93%","top 49%")});
      reveal.fromTo(photo,{y:wide?40:18,rotation:dir*(wide?5:2),scale:.86,
        clipPath:dir>0?"inset(0% 100% 0% 0%)":"inset(0% 0% 0% 100%)"},
        {y:0,rotation:0,scale:1,clipPath:"inset(0% 0% 0% 0%)",duration:.88,ease:"power2.out"},0)
        .fromTo(photo.querySelector("img"),{scale:1.26},{scale:1,duration:1,ease:"power2.out"},0);
    }
  });
  enter(".pro-skill, .pro-document",{...lift,x:-distance*.45},"top 103%","top 88%");
  enter("#credentials article",{x:-distance*.38},"top 104%","top 90%");
  nodes(".pro-certificate,.pro-printer").forEach(sheet=>{
    const paper=sheet.classList.contains("pro-certificate");
    gsap.fromTo(sheet,{y:wide?72:38,opacity:0,scale:.91,transformPerspective:1150,
      rotationX:paper?24:-12,rotationY:wide && paper?-12:0,transformOrigin:"50% 75%"},
      {y:0,opacity:1,scale:1,rotationX:0,rotationY:0,ease:"power2.out",scrollTrigger:scroll(sheet,"top 98%","top 50%")});
  });
  const footer=find(".pro-end");
  if(footer)gsap.from(footer.firstElementChild,{y:wide?-86:-42,ease:"none",
    scrollTrigger:scroll(footer,"top bottom","top 24%")});
  enter("#contact:not(:empty) p",{y:18},"top 99%","top 76%");
  const address=find(".pro-email");
  if(address){
    rollingTitle(address.querySelector("span"),scroll(address,"top 99%","top 77%"));
    gsap.from(address.querySelector("svg"),{rotation:90,scale:0,ease:"back.out(1.5)",scrollTrigger:scroll(address,"top 98%","top 77%")});
  }
  enter(".pro-end-nav",{y:16},"top 99%","top 84%");

  const gallery=find(".case-overview .case-media-block");
  if(gallery){
    const stacked=()=>find(".case-study").clientWidth<=780;
    gsap.fromTo(gallery,{y:()=>stacked()?15:0},{y:()=>stacked()?-6:-46,ease:"none",
      scrollTrigger:{...scroll(find(".case-overview"),"top 25%","bottom top"),invalidateOnRefresh:true}});
  }
  // Evidence can already be above the fold on a tall display. Keep it readable
  // at scrollY=0 and measure the stationary section rather than the moving text.
  nodes(".case-highlight:not([data-block=media])>.block-content").forEach(block=>{
    gsap.from(block,{y:16,ease:"power2.out",scrollTrigger:{
      trigger:block.parentElement,start:"top bottom",end:"clamp(top 85%)",scrub:true
    }});
  });

  let frame;
  const observer=new ResizeObserver(()=>{
    frame??=requestAnimationFrame(()=>{frame=undefined;ScrollTrigger.refresh();});
  });
  nodes(".pro-section .folio-wrap, .pro-hero, .pro-end, .case-study, .case-overview")
    .forEach(node=>observer.observe(node));
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);};
}

function intro(root){
  if(window.scrollY>=30 || location.hash || performance.getEntriesByType("navigation")[0]?.type==="back_forward")return;
  const name=root.querySelector(".pro-name");
  const tl=gsap.timeline({defaults:{ease:"power3.out",duration:.72}});
  if(name){
    const split=SplitText.create(name,{type:"lines",tag:"span",mask:"lines",linesClass:"name-line"});
    const frame=root.querySelector(".portrait-frame");
    tl.addLabel("open",0)
      .from(split.lines,{yPercent:114,rotation:4,transformOrigin:"left top",stagger:.09,onComplete:()=>split.revert()},"open")
      .fromTo(frame,{clipPath:"circle(0% at 50% 43%)"},{clipPath:"circle(82% at 50% 43%)",duration:.94,ease:"power3.inOut",clearProps:"clipPath"},"open")
      .fromTo(frame.querySelector(".portrait-shutter"),{display:"block",clipPath:"circle(80% at 50% 43%)"},
        {clipPath:"circle(0% at 50% 43%)",duration:.72,ease:"power3.inOut",clearProps:"clipPath,display"},"open+=.23")
      .fromTo(root.querySelector(".pro-signature path"),{drawSVG:"0%"},{drawSVG:"100%",duration:.68,ease:"power2.inOut"},"open+=.4")
      .from(root.querySelectorAll(".pro-field,.pro-opening,.pro-actions,.pro-meta"),
        {y:24,opacity:0,stagger:.055,clearProps:"opacity,transform"},.2);
  }else{
    tl.from(root.querySelectorAll(".case-hero-copy>*"),
      {y:22,opacity:.35,stagger:.055,clearProps:"opacity,transform"},0);
    const gallery=root.querySelector(".case-overview .study-demo");
    if(gallery && !root.dataset.flip)tl.fromTo(gallery,{clipPath:"inset(0% 0% 100% 0%)",scale:.96},
      {clipPath:"inset(0% 0% 0% 0%)",scale:1,duration:.68,clearProps:"clipPath,transform"},.05);
  }
}

function projectSequence(columns,wide,pinned,select){
  const section=columns.closest("#projects");
  const stage=section.querySelector(".pro-stage");
  const heading=stage.querySelector("h2");
  const list=columns.querySelector(".pro-entries");
  const rows=Array.from(list.children);
  const preview=columns.querySelector(".pro-preview");
  const count=rows.length;
  const fold={clipPath:"inset(12% 100% 12% 0% round 14px)"};
  const draw={clipPath:"inset(0% 0% 0% 0% round 14px)"};
  if(pinned){
    // Keep the entrance on the outer section. Measuring children while fixed
    // would give incorrect reveal positions on refresh and reverse scroll.
    gsap.timeline({scrollTrigger:{trigger:section,start:"top 92%",end:"top 12%",scrub:true}})
      .fromTo(heading,{x:-42},{x:0,duration:.46,ease:"power2.out"},0)
      .fromTo(rows,{x:-32},{x:0,stagger:{amount:.47},duration:.36,ease:"power1.out"},.17)
      .fromTo(preview,fold,{...draw,duration:.66,ease:"power2.inOut"},.22);
    const follow=trigger=>select(Math.round(trigger.progress*(count-1)));
    ScrollTrigger.create({
      trigger:section,pin:stage,start:"top 5%",anticipatePin:1,refreshPriority:1,
      end:()=>"+="+Math.round((count-1)*Math.min(330,window.innerHeight*.35)),
      onUpdate:follow,onRefresh:follow,
    });
  }else{
    for(const item of [heading,...rows]){
      gsap.fromTo(item,{x:wide?-34:-14},{x:0,ease:"power1.out",
        scrollTrigger:{trigger:item,start:"top 101%",end:"top 80%",scrub:true}});
    }
    if(!wide || !preview)return;
    gsap.fromTo(preview,fold,{...draw,ease:"power1.inOut",
      scrollTrigger:{trigger:columns,start:"top 94%",end:"top 48%",scrub:true}});
    if(count<2)return;
    const follow=trigger=>{
      const line=trigger.progress*(rows.at(-1).offsetTop-rows[0].offsetTop);
      select(Math.max(0,rows.findLastIndex(row=>row.offsetTop-rows[0].offsetTop<=line+1)));
    };
    ScrollTrigger.create({trigger:rows[0],endTrigger:rows.at(-1),start:"top 48%",end:"top 48%",
      onUpdate:follow,onRefresh:follow});
  }
  columns.dataset.tracking=pinned?"pinned":"flow";
  return ()=>{
    delete columns.dataset.tracking;
    // A pinned timeline can be torn down partway through a masked entrance.
    // Don't carry initial inline styles over to print or the next viewport.
    for(const node of [heading,...rows,preview]){
      node.style.removeProperty("opacity");
      node.style.removeProperty("transform");
      node.style.removeProperty("clip-path");
    }
  };
}

const motionScreens={
  wide:"screen and (min-width:721px) and (prefers-reduced-motion: no-preference)",
  narrow:"screen and (max-width:720px) and (prefers-reduced-motion: no-preference)",
};

export function useProjectScroll(scope,count,select){
  useGSAP(()=>{
    if(!count)return;
    const columns=scope.current;
    const wrap=columns.closest(".folio-wrap");
    const mm=gsap.matchMedia();
    // ScrollTrigger briefly detaches the pinned stage when measuring. Keep Tab
    // anchored to the active link, even on a late font or image refresh.
    let focused;
    function keepFocus(){
      focused=columns.contains(document.activeElement)?document.activeElement:null;
    }
    function resumeFocus(){
      if(focused?.isConnected && document.activeElement===document.body)focused.focus({preventScroll:true});
      focused=null;
    }
    ScrollTrigger.addEventListener("refreshInit",keepFocus);
    ScrollTrigger.addEventListener("refresh",resumeFocus);
    mm.add(motionScreens,ctx=>{
      let pinned,sequence,frame;
      const {wide}=ctx.conditions;
      function measure(){
        const fits=wide && count>1 && !columns.closest(".pro[data-focused]") && columns.dataset.visual==="true" &&
          wrap.offsetHeight<=window.innerHeight-Math.max(132,window.innerHeight*.15);
        if(pinned===fits)return;
        pinned=fits;
        const active=document.activeElement;
        sequence?.revert();
        sequence=gsap.context(()=>projectSequence(columns,wide,pinned,select));
        ScrollTrigger.refresh();
        if(columns.contains(active) && document.activeElement===document.body)active.focus({preventScroll:true});
      }
      function resize(){
        frame??=requestAnimationFrame(()=>{frame=undefined;measure();});
      }
      // The resize handler owns and replaces its own context.
      ctx.ignore(measure);
      const observer=new ResizeObserver(resize);
      observer.observe(wrap);
      window.addEventListener("resize",resize);
      return ()=>{
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("resize",resize);
        sequence?.revert();
      };
    });
    return ()=>{
      ScrollTrigger.removeEventListener("refreshInit",keepFocus);
      ScrollTrigger.removeEventListener("refresh",resumeFocus);
      mm.revert();
    };
  },{scope,dependencies:[count],revertOnUpdate:true});
}

// Native anchors, details and scrolling still work before hydration and without motion.
export function useReadingMotion(scope,slug){
  useGSAP(()=>{
    const root=scope.current;
    const mm=gsap.matchMedia();
    const progress=root.querySelector(".reading-progress");
    const file=root.querySelector(".case-study");
    mm.add(motionScreens,ctx=>readingSequence(root,ctx.conditions.wide));
    mm.add("screen and (prefers-reduced-motion: no-preference)",ctx=>{
      if(!root.hasAttribute("data-focused"))intro(root);
      const open=ctx.add(null,event=>{
        if(!event.target.open)return;
        if(event.target.matches(".pro-skill")){
          const content=event.target.querySelectorAll(":scope > :not(summary)");
          if(content.length)gsap.fromTo(content,{y:14,opacity:0},{y:0,opacity:1,ease:"power2.out",
            duration:.28,stagger:{amount:.12},overwrite:true,clearProps:"transform,opacity"});
          return;
        }
        const body=event.target.querySelector(":scope > .block-content, :scope > div");
        if(body)gsap.fromTo(body,{y:-6,opacity:.45},{y:0,opacity:1,duration:.25,ease:"power2.out",overwrite:true,clearProps:"transform,opacity"});
      });
      root.addEventListener("toggle",open,true);
      const loaded=ctx.add(null,event=>{
        if(event.target.matches?.(".demo-frame img"))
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

export function usePreviewMotion(scope,index,previous){
  useGSAP(()=>{
    const node=scope.current;
    const active=node.querySelector('[data-example="'+index+'"]');
    if(!active)return;
    active.setAttribute("data-featured","");
    const mm=gsap.matchMedia();
    mm.add(motionScreens.wide,ctx=>{
      if(active.matches(":focus-visible, :has(:focus-visible)"))return;
      const arrow=active.querySelector(".pro-work-name svg");
      if(arrow)gsap.fromTo(arrow,{x:-5,y:5,scale:.85},{x:0,y:0,scale:1,duration:.24,ease:"power2.out"});
      const incoming=node.querySelector(".preview-sheet[data-previous=false]");
      if(!incoming || previous<0)return;
      const direction=index>previous?1:-1;
      const caption=node.querySelectorAll(".preview-caption>*");
      gsap.from(caption,{opacity:0,y:direction*14,ease:"power3.out",duration:.22,stagger:.045,clearProps:"transform,opacity"});
      const outgoing=node.querySelector(".preview-sheet[data-previous=true]");
      if(!outgoing)return;
      const image=incoming.querySelector("img");
      // Keep the old frame visible until the replacement is ready. A new
      // selection disposes both the pending event and its animation.
      const slide=ctx.add(null,()=>{
        const edge=direction>0?"polygon(0% 120%,100% 100%,100% 100%,0% 120%)":
          "polygon(0% 0%,100% -20%,100% -20%,0% 0%)";
        gsap.timeline({defaults:{ease:"power2.out",duration:active.matches(":hover")?.28:.42}})
          .to(outgoing,{yPercent:-direction*22,scale:.9,opacity:.55},0)
          .fromTo(incoming,{opacity:1,clipPath:edge},
            {clipPath:"polygon(0% 0%,100% 0%,100% 100%,0% 100%)",clearProps:"opacity,clipPath"},0)
          .fromTo(incoming.firstElementChild,{yPercent:direction*23,scale:1.09},
            {yPercent:0,scale:1,clearProps:"transform"},0);
      });
      if(!image || image.complete){slide();return;}
      gsap.set(incoming,{opacity:0});
      image.addEventListener("load",slide,{once:true});
      image.addEventListener("error",slide,{once:true});
      return ()=>{
        image.removeEventListener("load",slide);
        image.removeEventListener("error",slide);
      };
    });
    return ()=>{mm.revert();active.removeAttribute("data-featured");};
  },{scope,dependencies:[index,previous],revertOnUpdate:true});
}
