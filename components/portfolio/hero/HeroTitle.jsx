"use client";

import { useEffect, useRef } from "react";
import { stagger, useAnimate } from "motion/react";

export default function HeroTitle({ name, lang }) {
  const [scope, animate] = useAnimate();
  const title = useRef(null);
  const [first, ...rest] = name.trim().split(/\s+/);
  const lines = [[first], rest].filter((line) => line.length);

  useEffect(() => {
    const heading = title.current;
    if (!heading) return;
    const context = document.createElement("canvas").getContext("2d");
    if (!context) return;
    const words = Array.from(heading.querySelectorAll("[data-name-word]"));

    function fitWords() {
      const style = getComputedStyle(heading);
      context.font = `700 100px ${style.fontFamily}`;
      const letterSpacing = Math.max(0, (parseFloat(style.letterSpacing) || 0) / parseFloat(style.fontSize) * 100);
      const widths = words.map((word) => {
        const text = word.textContent.trim().toLocaleUpperCase(lang);
        return context.measureText(text).width + Array.from(text).length * letterSpacing;
      });
      const maxWidth = Math.max(1, ...widths);
      const room = heading.clientWidth - 6;
      const fit = `${Math.max(12, room * 100 / maxWidth).toFixed(1)}px`;
      if (heading.style.getPropertyValue("--title-fit") !== fit) {
        heading.style.setProperty("--title-fit", fit);
      }
    }

    let live = true;
    const observer = new ResizeObserver(fitWords);
    observer.observe(heading);
    words.forEach((word) => observer.observe(word));
    fitWords();
    document.fonts.ready.then(() => { if (live) fitWords(); });
    return () => { live = false; observer.disconnect(); };
  }, [lang, name]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const transition = animate("[data-hero-word]", { y: ["52%", "23%", "0%"], opacity: [.42, .76, 1] }, {
      duration: 1.3, delay: stagger(.17), times: [0, .46, 1], ease: [.23, 1, .32, 1],
    });
    function finish(event) { if (event.matches) transition.complete(); }
    preference.addEventListener("change", finish);
    return () => { preference.removeEventListener("change", finish); transition.stop(); };
  }, [animate]);

  return (
    <h1 ref={title} className="cover-name" id="hero-name" aria-label={name}>
      <span ref={scope} aria-hidden="true" className="cover-name-lines">
        {lines.map((line, index) => (
          <span className="cover-name-line" key={index}>
            {line.map((word, position) => (
              <span data-name-word className="cover-name-mask" key={position}>
                <span data-hero-word>{word}</span>{" "}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}
