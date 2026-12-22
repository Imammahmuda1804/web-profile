import { useLayoutEffect, useRef } from "react";

// Both endpoints live in the same viewport. Measure after wrapping and font changes.
export default function Leader({home=false}) {
  const line=useRef(null);
  useLayoutEffect(()=>{
    const path=line.current;
    const world=path.closest(".world");
    const dot=world.querySelector(home?'[data-stop="monitor"]':".world-anchor");
    const label=world.querySelector(home?".world-intro":".world-note");
    const box=element=>element.getBoundingClientRect();
    const canvas=world.querySelector("canvas.world-canvas");
    let edgeX;
    function draw(event) {
      const {width,height,left,top}=box(world);
      const point=box(dot);
      const x=event?.detail?.x ?? point.left-left+point.width/2;
      const y=event?.detail?.y ?? point.top-top+point.height/2;
      if(event?.detail) {
        edgeX=event.detail.edgeX;
        dot.style.left=x+"px";
        dot.style.top=y+"px";
        dot.style.margin="0";
      }
      const portrait=width/height<=1.03;
      let d;
      if(!home) {
        const end=box(label.querySelector(".world-eyelet"));
        const endX=end.left-left+end.width/2;
        const endY=end.top-top+end.height/2;
        if(dot.dataset.point==="experience" && edgeX!=null){
          const bend=y+(endY-y)*.58;
          d="M"+x+" "+y+" H"+edgeX+(portrait?" V"+bend+" L"+endX+" "+endY:" L"+endX+" "+endY);
        }else if(portrait && dot.dataset.point==="education"){
          // Run down the outside edge of the open book, clear of both pages.
          const edge=Math.min(width-14,Math.max(endX,x+Math.min(width*.31,height*.15)));
          d="M"+x+" "+y+" L"+edge+" "+(y+(endY-y)*.105)+" V"+(y+(endY-y)*.71)+" L"+endX+" "+endY;
        }else{
          d=portrait
            ? "M"+x+" "+y+" L"+endX+" "+(y+(endY-y)*.64)+" V"+endY
            : "M"+x+" "+y+" L"+(x+(endX-x)*.56)+" "+endY+" H"+endX;
        }
      } else if(portrait) {
        const end=box(label);
        const endY=end.bottom+13-top;
        const endX=width*.5;
        d=endY>y-15?"":"M"+x+" "+y+" V"+(endY+Math.min((y-endY)*.6,Math.abs(x-endX)))+" L"+endX+" "+endY;
      } else {
        const title=world.querySelector(".world-intro span");
        const end=box(title);
        const endY=end.top-top+end.height/2;
        const endX=end.right+16-left;
        const elbow=x+(endX-x)*.5;
        d=!end.width?"":"M"+x+" "+y+" L"+elbow+" "+endY+" H"+endX;
      }
      path.setAttribute("d",d);
    }
    const resize=new ResizeObserver(draw);
    resize.observe(label);
    resize.observe(world);
    resize.observe(dot);
    draw();
    label.addEventListener("animationend",draw);
    dot.addEventListener("animationend",draw);
    if(!home) canvas.addEventListener("studio-anchor",draw);
    return ()=>{
      resize.disconnect();
      label.removeEventListener("animationend",draw);
      dot.removeEventListener("animationend",draw);
      canvas.removeEventListener("studio-anchor",draw);
    };
  },[home]);
  return <svg className="world-leader" aria-hidden="true"><path ref={line} pathLength="1"/></svg>;
}
