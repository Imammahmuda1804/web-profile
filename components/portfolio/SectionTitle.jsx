"use client";

import { useEffect } from "react";
import { useAnimate, useInView } from "motion/react";

export default function SectionTitle({ id, children, reveal = false }) {
  const [scope, animate] = useAnimate();
  const visible = useInView(scope, { once: true, margin: "0px 0px 36px 0px" });

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!visible || !reveal || preference.matches) return;
    const transition = animate("[data-reveal-text]", { y: ["52%", "0%"], opacity: [.4, 1] }, {
      duration: .84, ease: [.23, 1, .32, 1],
    });
    function finish(event) { if (event.matches) transition.complete(); }
    preference.addEventListener("change", finish);
    return () => { preference.removeEventListener("change", finish); transition.stop(); };
  }, [visible, reveal, animate]);

  return <h2 ref={reveal ? scope : undefined} id={id} className="editorial-heading reveal-title"><span data-reveal-text>{children}</span></h2>;
}
