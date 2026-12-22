"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInView, useScroll } from "motion/react";
import usePrefersReducedMotion from "@/components/portfolio/usePrefersReducedMotion";

const DecorationScene = dynamic(() => import("./DecorationScene"), { ssr: false });
let hasWebGL;

export default function ScrollDecoration({ kind }) {
  const ref = useRef(null);
  const nearby = useInView(ref, { margin: "120px 0px" });
  const visible = useInView(ref);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: kind === "switches" ? ["start end", "start 77%"] : ["start end", "end start"],
  });
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (!nearby || reduced) return;
    const frame = requestAnimationFrame(() => {
      if (hasWebGL === undefined) {
        const context = document.createElement("canvas").getContext("webgl2");
        hasWebGL = Boolean(context);
        context?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      setSupported(hasWebGL);
    });
    return () => cancelAnimationFrame(frame);
  }, [nearby, reduced]);

  return (
    <figure ref={ref} className="scroll-decoration" data-decoration={kind} aria-hidden="true">
      <Image className="scroll-decoration-still" src={"/images/ornaments/" + kind + ".webp"}
        alt="" fill unoptimized />
      {nearby && !reduced && supported && <DecorationScene kind={kind} progress={scrollYProgress} visible={visible} />}
    </figure>
  );
}
