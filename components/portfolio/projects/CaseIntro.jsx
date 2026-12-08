"use client";

import { useEffect } from "react";
import { stagger, useAnimate, useInView } from "motion/react";

export default function CaseIntro({ description }) {
  const [scope, animate] = useAnimate();
  const inView = useInView(scope, { once: true });
  const sentences = description.trim().split(/(?<=[.!?])\s+(?=\p{Lu})/u);
  const [first, ...rest] = sentences;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!inView || preference.matches) return;
    const entrance = animate("[data-case-line]", { opacity: [.45, 1], y: [10, 0] }, {
      duration: .56, delay: stagger(.12), ease: [.23, 1, .32, 1],
    });
    const finish = (event) => { if (event.matches) entrance.complete(); };
    preference.addEventListener("change", finish);
    return () => { preference.removeEventListener("change", finish); entrance.stop(); };
  }, [animate, inView]);

  return <p className="editorial-lede case-intro" ref={scope}>
    <span data-case-line>{first}</span>{rest.length > 0 && <> <span data-case-line>{rest.join(" ")}</span></>}
  </p>;
}
