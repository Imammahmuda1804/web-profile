"use client";

import { useRef } from "react";
import { useInView } from "motion/react";

export default function AmbientMotion({ as: Element = "div", className, children, ...props }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: "some" });

  return <Element ref={ref} className={className} data-ambient-in-view={inView} {...props}>{children}</Element>;
}
