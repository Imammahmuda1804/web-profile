"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useInView, useScroll } from "motion/react";
import usePrefersReducedMotion from "@/components/portfolio/usePrefersReducedMotion";

const RackScene = dynamic(() => import("./RackScene"), { ssr: false });

export default function RackScroll() {
  const anchor = useRef(null);
  const nearby = useInView(anchor, { margin: "160px 0px" });
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: anchor, offset: ["start end", "end start"] });
  const [webgl, setWebgl] = useState(null);

  useEffect(() => {
    if (!nearby || reduced || webgl !== null) return;
    const frame = requestAnimationFrame(() => {
      const context = document.createElement("canvas").getContext("webgl2");
      setWebgl(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    return () => cancelAnimationFrame(frame);
  }, [nearby, reduced, webgl]);

  return (
    <div ref={anchor} className="rack-scroll">
      {nearby && !reduced && webgl && <RackScene progress={scrollYProgress} />}
    </div>
  );
}
