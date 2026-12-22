"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useInView, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import { FiArrowUpRight, FiPause, FiPlay } from "react-icons/fi";
import SectionTitle from "@/components/portfolio/SectionTitle";
import { localizedPath } from "@/lib/portfolioRoutes.mjs";

const Scene = dynamic(() => import("./WorkbenchScene"), { ssr: false });
const activeMotionQuery = "(prefers-reduced-motion: no-preference)";
const scrollQuery = "(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

function subscribe(callback) {
  const queries = [activeMotionQuery, scrollQuery].map((query) => window.matchMedia(query));
  queries.forEach((media) => media.addEventListener("change", callback));
  return () => queries.forEach((media) => media.removeEventListener("change", callback));
}
const getActiveMotion = () => window.matchMedia(activeMotionQuery).matches;
const getScroll = () => window.matchMedia(scrollQuery).matches;
const serverValue = () => false;

const steps = [
  {
    chapter: "process",
    id: ["Petakan kebutuhan", "Bagaimana wisatawan memilih di antara dua destinasi dengan ribuan ulasan? Di Ranah Insight, saya memetakan informasi yang perlu mereka lihat berdampingan.", "Lihat analisis Ranah Insight"],
    en: ["Map requirements", "How do travelers choose between two destinations with thousands of reviews? For Ranah Insight, I mapped out what they needed to see side by side.", "Explore the Ranah Insight analysis"],
  },
  {
    project: "kpr-housing-platform",
    chapter: "solution",
    id: ["Rancang dan bangun", "Di aplikasi KPR, saya menghubungkan simulasi angsuran dengan formulir pengajuan. Admin bisa memeriksa dokumen sebelum pemohon membayar lewat Midtrans.", "Lihat alur pengajuan KPR"],
    en: ["Design and build", "I connected the mortgage calculator to the application form. Administrators can review documents before the applicant pays through Midtrans.", "Explore the mortgage application flow"],
  },
  {
    chapter: "result",
    id: ["Uji dan perbaiki", "Saya menyusun 22 skenario uji untuk situs wisatawan, 20 untuk panel admin, dan 6 untuk aplikasi seluler Ranah Insight. Setelah ada perubahan, saya menguji ulang alur yang terdampak.", "Lihat hasil pengujian"],
    en: ["Test and improve", "I wrote 22 test scenarios for the traveler website, 20 for the admin panel and 6 for the Ranah Insight mobile app. After changes, I retested the affected flows.", "Review the test results"],
  },
];

class SceneBoundary extends Component {
  state = { unavailable: false };
  static getDerivedStateFromError() { return { unavailable: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.unavailable ? null : this.props.children; }
}

export default function PracticeSection({ lang, projectSlugs, ranahSlug, figure }) {
  const track = useRef(null);
  const stage = useRef(null);
  const immediate = useRef(true);
  const activePhase = useRef(0);
  const approaching = useInView(stage, { margin: "180px", once: true });
  const motionAllowed = useSyncExternalStore(subscribe, getActiveMotion, serverValue);
  const scrollAllowed = useSyncExternalStore(subscribe, getScroll, serverValue);
  const seek = useMotionValue(0);
  const previousProgress = useRef(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 28%", "end 72%"] });
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [supported, setSupported] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const en = lang === "en";
  const trackScroll = scrollAllowed && !paused;
  const live = approaching && motionAllowed && supported && !unavailable;

  useEffect(() => {
    if (!approaching || !motionAllowed || supported || unavailable) return;
    const frame = requestAnimationFrame(() => {
      const context = document.createElement("canvas").getContext("webgl2");
      setSupported(Boolean(context));
      if (!context) setUnavailable(true);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    return () => cancelAnimationFrame(frame);
  }, [approaching, motionAllowed, supported, unavailable]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const delta = Math.abs(progress - previousProgress.current);
    previousProgress.current = progress;
    if (!trackScroll || delta < .0005) return;
    immediate.current = false;
    seek.set(progress);
    const next = Math.round(progress * (steps.length - 1));
    if (activePhase.current !== next) {
      activePhase.current = next;
      setPhase(next);
    }
  });

  function choose(index, event) {
    immediate.current = event.detail === 0 || paused;
    seek.set(index / (steps.length - 1));
    activePhase.current = index;
    setPhase(index);
    setAnnouncement(steps[index][lang][0]);
  }

  function togglePause() {
    immediate.current = true;
    setPaused((value) => !value);
  }

  const disableScene = useCallback(() => {
    setReady(false);
    setUnavailable(true);
  }, []);

  return (
    <section id="approach" className="editorial-section practice" aria-labelledby="practice-title"
      data-scroll-enabled={trackScroll} data-scene-paused={paused}>
      <div className="editorial-wrap">
        <div className="workbench-header">
          <div className="workbench-intro">
            <SectionTitle id="practice-title" reveal>{en ? "How I work" : "Cara saya bekerja"}</SectionTitle>
          </div>
          {figure}
        </div>
        <div className="practice-track" ref={track}>
          <div className="practice-writing">
            {steps.map((step, index) => (
              <article className="practice-step" data-active={phase === index} id={"work-stage-" + (index + 1)} key={step.chapter}>
                <p className="practice-number">0{index + 1} / 03</p>
                <h3 data-copy-motion="title">{step[lang][0]}</h3>
                <p className="practice-description" data-copy-motion="body">{step[lang][1]}</p>
                {projectSlugs.includes(step.project || ranahSlug) && <a className="editorial-arrow-link" href={localizedPath("/projects/" + (step.project || ranahSlug), lang) + "#case-" + step.chapter}>
                  {step[lang][2]}<FiArrowUpRight aria-hidden="true" />
                </a>}
              </article>
            ))}
          </div>
          <div className="workbench" ref={stage} data-phase={phase} data-renderer={ready && live ? "webgl" : "still"}>
            <div className="workbench-top">
              <span>{en ? "Workflow" : "Alur kerja"}</span>
              <span className="workbench-counter" aria-hidden="true">0{phase + 1}/03</span>
              {motionAllowed && !unavailable && <button type="button" className="workbench-pause" onClick={togglePause}>
                {paused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
                {paused ? (en ? "Resume motion" : "Lanjutkan gerak") : (en ? "Pause motion" : "Jeda gerak")}
              </button>}
            </div>
            <div className="workbench-visual" aria-hidden="true">
              <Image src={"/images/workbench/workflow-" + lang + "-" + phase + ".webp"}
                className="workbench-still" alt="" fill unoptimized />
              {live && <motion.div className="workbench-canvas" initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: .2 }}>
                <SceneBoundary onUnavailable={disableScene}>
                  <Scene lang={lang} phase={phase} seek={seek} immediate={immediate}
                    onReady={() => setReady(true)} onUnavailable={disableScene} />
                </SceneBoundary>
              </motion.div>}
            </div>
            <div className="workbench-bottom">
              <div className="workbench-stages" role="group" aria-label={en ? "Workflow stages" : "Tahap kerja"}>
                {steps.map((step, index) => <button type="button" key={step.chapter}
                  aria-pressed={phase === index} onClick={(event) => choose(index, event)}>
                  <span aria-hidden="true">0{index + 1}</span> {step[lang][0]}
                </button>)}
              </div>
              <span role="status" className="sr-only">{announcement}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
