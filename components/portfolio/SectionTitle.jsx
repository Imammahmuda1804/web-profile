"use client";

import { useEffect, useRef } from "react";
import { useInView } from "motion/react";

export default function SectionTitle({ id, children, reveal = false }) {
  const scope = useRef(null);
  const visible = useInView(scope, { once: true, margin: "0px 0px 36px 0px" });

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const text = scope.current?.firstElementChild;
    if (!visible || !reveal || !text || preference.matches) return;
    const transition = text.animate([
      { opacity: .72, transform: "translateY(14px)" },
      { opacity: 1, transform: "translateY(0)" },
    ], { duration: 840, easing: "cubic-bezier(.23, 1, .32, 1)" });
    function finish(event) { if (event.matches) transition.finish(); }
    preference.addEventListener("change", finish);
    return () => { preference.removeEventListener("change", finish); transition.cancel(); };
  }, [visible, reveal]);

  return <h2 ref={reveal ? scope : undefined} id={id} className="editorial-heading reveal-title" data-text-exit={reveal || undefined}>
    <span data-reveal-text>{children}</span>
  </h2>;
}
