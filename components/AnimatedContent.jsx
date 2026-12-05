"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function AnimatedContent({
  children,
  distance = 24,
  direction = "vertical",
  duration = 0.35,
  delay = 0,
  className = "",
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const axis = direction === "horizontal" ? "x" : "y";

  return (
    <motion.div
      initial={{ [axis]: distance, opacity: 0 }}
      whileInView={{ [axis]: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration, ease: [0.25, 0.1, 0.25, 1], delay: Math.min(delay, 0.15) }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
