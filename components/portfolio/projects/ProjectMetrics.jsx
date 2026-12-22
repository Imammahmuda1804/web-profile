"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

function MetricValue({ value, unit, lang, animate }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (!animate || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const started = performance.now();
    let frame;
    function update(time) {
      const progress = Math.min(1, (time - started) / 620);
      const ease = 1 - (1 - progress) ** 3;
      setShown(value * ease);
      if (progress < 1) frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [animate, inView, value]);

  const suffix = unit && unit !== "%" ? ` ${unit}` : unit || "";
  const formatter = new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US", {
    maximumFractionDigits: Math.min(8, (String(value).split(".")[1] || "").length),
  });
  return <strong ref={ref}><span className="sr-only">{formatter.format(value)}{suffix}</span>
    <span aria-hidden="true">{formatter.format(shown)}{suffix}</span></strong>;
}

export default function ProjectMetrics({ metrics, lang, animate = false }) {
  if (!metrics.length) return null;
  return <dl className="project-card-metrics">
    {metrics.map(({ label, value, unit }, index) => <div key={`${label}-${index}`}>
      <dt>{label}</dt><dd><MetricValue key={value} {...{ value, unit, lang, animate }} /></dd>
    </div>)}
  </dl>;
}
