"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "motion/react";
import { FiArrowUpRight, FiBarChart2, FiColumns, FiLayers } from "react-icons/fi";
import SectionTitle from "@/components/portfolio/SectionTitle";
import usePrefersReducedMotion from "@/components/portfolio/usePrefersReducedMotion";

const screens = [
  {
    id: "comparison", Icon: FiColumns, width: 1500, height: 1108, highlight: [2.5, 69, 64.5, 29],
    label: { id: "Bandingkan destinasi", en: "Compare destinations" },
    alt: { id: "Layar Ranah Insight dengan dua destinasi wisata berdampingan", en: "Ranah Insight showing two destinations side by side" },
    description: { id: "Saya menaruh dua destinasi bersebelahan agar wisatawan bisa membandingkan ringkasan ulasan tanpa membuka dua halaman.", en: "I put the destinations side by side so travelers can compare review summaries without opening two pages." },
  },
  {
    id: "sentiment", Icon: FiBarChart2, width: 1440, height: 795, highlight: [72, 54, 26.5, 44],
    label: { id: "Baca sentimen", en: "Read sentiment" },
    alt: { id: "Ringkasan sentimen dengan distribusi ulasan menurut aspek destinasi", en: "Sentiment summary with reviews grouped by destination aspect" },
    description: { id: "Saya memisahkan sentimen menurut aspek, seperti akses dan fasilitas, supaya penilaian umum punya konteks.", en: "I grouped sentiment by aspect, such as access and facilities, to give the overall rating more context." },
  },
  {
    id: "topics", Icon: FiLayers, width: 1130, height: 860, highlight: [4, 39, 92, 58],
    label: { id: "Jelajahi topik", en: "Explore topics" },
    alt: { id: "Peta pengalaman dari ulasan dengan kartu topik berulang", en: "Review experience map showing cards for recurring topics" },
    description: { id: "Saya menampilkan topik berulang sebagai kartu agar wisatawan bisa melihat apa yang sering dibahas dalam ulasan.", en: "I turned recurring topics into cards so travelers can see what people often mention in their reviews." },
  },
];

export default function RanahDemo({ lang }) {
  const [active, setActive] = useState(0);
  const [instant, setInstant] = useState(false);
  const reduced = usePrefersReducedMotion();
  const en = lang === "en";

  return <section id="ranah-demo" className="ranah-demo" aria-labelledby="ranah-demo-title">
    <div className="ranah-demo-head">
      <SectionTitle id="ranah-demo-title" reveal>{en ? "Explore Ranah Insight" : "Jelajahi Ranah Insight"}</SectionTitle>
      <a className="editorial-arrow-link" href="https://www.ranahinsight.web.id/" target="_blank" rel="noreferrer">
        {en ? "Open Ranah Insight" : "Buka Ranah Insight"}<FiArrowUpRight aria-hidden="true" />
      </a>
    </div>
    <div className="ranah-desk">
      <div className="ranah-desk-controls" role="group" aria-label={en ? "Product screens" : "Layar aplikasi"}>
        {screens.map(({ id, label, Icon }, index) => <button type="button" key={id} aria-pressed={active === index}
          onClick={(event) => { setInstant(event.detail === 0); setActive(index); }}>
          <Icon aria-hidden="true" /><span>{label[lang]}</span>
        </button>)}
      </div>
      <p className="ranah-screen-note" aria-live="polite">{screens[active].description[lang]}</p>
      <div className="ranah-screen" data-screen={screens[active].id}>
        {screens.map(({ id, label, alt, width, height, highlight }, index) => {
          const chosen = active === index;
          const [left, top, w, h] = highlight;
          return <motion.div className="ranah-screen-layer" key={id} aria-hidden={!chosen} data-active={chosen}
            initial={false} animate={{ opacity: chosen ? 1 : 0 }} transition={{ duration: reduced || instant ? 0 : .18, ease: [.23, 1, .32, 1] }}>
            <div className="ranah-screen-capture" style={{ aspectRatio: `${width} / ${height}` }}>
              <Image src={`/images/projects/ranah-insight-${id}.webp`} alt={alt[lang]} width={width} height={height}
                sizes="(max-width: 760px) 92vw, 74vw" />
              <span className="ranah-screen-highlight" aria-hidden="true" style={{ left: `${left}%`, top: `${top}%`, width: `${w}%`, height: `${h}%` }} />
            </div>
            <a className="ranah-screen-link" href={`/images/projects/ranah-insight-${id}.webp`} target="_blank" rel="noreferrer" tabIndex={chosen ? undefined : -1}>
              {en ? "Enlarge screenshot" : "Perbesar tangkapan layar"}<FiArrowUpRight aria-hidden="true" /><span className="sr-only">{label[lang]}</span>
            </a>
          </motion.div>;
        })}
      </div>
    </div>
  </section>;
}
