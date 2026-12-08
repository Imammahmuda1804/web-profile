"use client";

import { useEffect, useRef } from "react";
import { useInView } from "motion/react";

export default function CaseIntro({ description }) {
  const scope = useRef(null);
  const inView = useInView(scope, { once: true });
  const sentences = description.trim().split(/(?<=[.!?])\s+(?=\p{Lu})/u);
  const [first, ...rest] = sentences;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!inView || !scope.current || preference.matches) return;
    const lines = [...scope.current.querySelectorAll("[data-case-line]")];
    const animations = lines.map((line, index) => line.animate([
      { opacity: .45, transform: "translateY(10px)" },
      { opacity: 1, transform: "translateY(0)" },
    ], { duration: 560, delay: index * 120, easing: "cubic-bezier(.23, 1, .32, 1)", fill: "backwards" }));
    const finish = (event) => {
      if (event.matches) animations.forEach((animation) => animation.finish());
    };
    preference.addEventListener("change", finish);
    return () => {
      preference.removeEventListener("change", finish);
      animations.forEach((animation) => animation.cancel());
    };
  }, [inView]);

  return <p className="editorial-lede case-intro" ref={scope}>
    <span data-case-line>{first}</span>{rest.length > 0 && <> <span data-case-line>{rest.join(" ")}</span></>}
  </p>;
}
