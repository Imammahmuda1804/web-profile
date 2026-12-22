"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import Image from "next/image";
import { FiCreditCard, FiPause, FiPlay } from "react-icons/fi";
import { defaultPortrait, portraits } from "@/lib/portfolioPortraits.mjs";
import LanyardCanvas from "./LanyardCanvas";

const photoMotion = {
  entering: { opacity: 0 },
  visible: { opacity: 1 },
  leaving: (animate) => ({ opacity: 0, transition: { duration: animate ? .22 : 0 } }),
};

export default function PortraitGallery({ photo, name, lang }) {
  const coverPortraits = portraits;
  const primary = coverPortraits.find(({ tone }) => tone === "paper");
  const gallery = photo && photo !== defaultPortrait && !coverPortraits.some(({ src }) => src === photo)
    ? [{ src: photo, id: "Foto profil", en: "Profile photo" }, ...coverPortraits]
    : [primary, ...coverPortraits.filter((portrait) => portrait !== primary)].filter(Boolean);
  const [selection, setSelection] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [ambientPaused, setAmbientPaused] = useState(false);
  const display = useRef(null);
  const inView = useInView(display, { amount: .25 });
  const label = lang === "en" ? "Portrait styles" : "Pilihan tampilan potret";
  const pauseLabel = lang === "en" ? "Pause ambient animation" : "Jeda animasi hiasan";
  const resumeLabel = lang === "en" ? "Resume ambient animation" : "Lanjutkan animasi hiasan";
  const selected = gallery[selection];

  function choose(index, event) {
    setAnimate(event.detail > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSelection(index);
    const ceiling = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    if (display.current && display.current.getBoundingClientRect().top < ceiling) {
      display.current.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div className="portrait-gallery" data-ambient-paused={ambientPaused}>
      <div className="portrait-depth" data-portrait-depth={selected ? "" : undefined}>
        <div ref={display} className="portrait-display" data-tone={selected?.tone} data-display={selected ? "photo" : "lanyard"}>
          <AnimatePresence initial={false} custom={animate}>
            <motion.div key={selected?.src || "lanyard"} className="portrait-layer"
              variants={photoMotion} initial={animate ? "entering" : false} animate="visible" exit="leaving"
              transition={{ duration: animate ? .22 : 0, ease: [.23, 1, .32, 1] }}>
              {selected ? <Image src={selected.src} alt={name + " · " + selected[lang]}
                sizes="(max-width: 760px) calc(100vw - 48px), (max-width: 1240px) 39vw, 450px"
                fill
                className="portrait-image" data-parallax="portrait" />
                : <LanyardCanvas name={name} lang={lang} />}
            </motion.div>
          </AnimatePresence>
          {selected && <svg aria-hidden="true" className="portrait-ambient" data-playing={inView && !ambientPaused}>
            <rect width="100%" height="100%" rx="9" pathLength="100" className="portrait-ambient-beam" />
          </svg>}
        </div>
      </div>
      <div role="group" aria-label={label} className="portrait-controls">
        {gallery.map((portrait, index) => (
          <button key={portrait.src} type="button" className="portrait-option"
            aria-label={portrait[lang]} aria-pressed={index === selection} onClick={(event) => choose(index, event)}>
            <Image src={portrait.src} alt="" width={40} height={40} />
          </button>
        ))}
        <button type="button" className="portrait-option portrait-lanyard-option" aria-pressed={!selected}
          onClick={(event) => choose(gallery.length, event)}><FiCreditCard aria-hidden="true" />Lanyard</button>
        {selected && <button type="button" className="portrait-option portrait-ambient-toggle"
          aria-label={ambientPaused ? resumeLabel : pauseLabel} title={ambientPaused ? resumeLabel : pauseLabel}
          onClick={() => setAmbientPaused((value) => !value)}>
          {ambientPaused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
        </button>}
      </div>
    </div>
  );
}

