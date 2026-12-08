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
    id: ["Petakan kebutuhan", "Saya memisahkan alur wisatawan dan admin. Wisatawan perlu membaca pola ulasan, sementara admin perlu mengelola data destinasi."],
    en: ["Map requirements", "I separated the traveler and admin workflows. Travelers need to explore review patterns, while admins need to manage destination data."],
  },
  {
    chapter: "solution",
    id: ["Bangun fitur", "Saya menghubungkan web Next.js dan aplikasi Flutter ke API NestJS. Data ulasan yang sama bisa disajikan sesuai kebutuhan tiap perangkat."],
    en: ["Build the features", "I connected the Next.js site and Flutter app to a NestJS API. Each device could present the same review data in the appropriate format."],
  },
  {
    chapter: "result",
    id: ["Uji alur utama", "Saya mendokumentasikan 48 skenario uji fungsi. Cakupannya meliputi 22 skenario web wisatawan, 20 web admin, dan 6 aplikasi mobile."],
    en: ["Test the main flows", "I documented 48 functional test scenarios covering the traveler site (22), admin site (20), and mobile app (6)."],
  },
];
const slug = "tourism-bi-platform";

class SceneBoundary extends Component {
  state = { unavailable: false };
  static getDerivedStateFromError() { return { unavailable: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.unavailable ? null : this.props.children; }
}

export default function PracticeSection({ lang, projectSlugs }) {
  const track = useRef(null);
  const stage = useRef(null);
  const immediate = useRef(true);
  const activePhase = useRef(0);
  const approaching = useInView(stage, { margin: "180px", once: true });
  const motionAllowed = useSyncExternalStore(subscribe, getActiveMotion, serverValue);
  const scrollAllowed = useSyncExternalStore(subscribe, getScroll, serverValue);
  const seek = useMotionValue(0);
  const previousProgress = useRef(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 20%", "end 88%"] });
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [supported, setSupported] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const en = lang === "en";
  const hasProject = projectSlugs.includes(slug);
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
          <SectionTitle id="practice-title" reveal>{en ? "Inside a project" : "Di balik sebuah proyek"}</SectionTitle>
          <p className="editorial-lede">{en
            ? "Three decisions behind the Ranah Insight travel-review platform. Choose a stage or follow the sequence as you scroll."
            : "Tiga tahap pembuatan Ranah Insight, platform ulasan destinasi wisata. Pilih tahap atau ikuti urutannya saat menggulir."}</p>
        </div>
        <div className="practice-track" ref={track}>
          <div className="practice-writing">
            {steps.map((step, index) => (
              <article className="practice-step" data-active={phase === index} id={"work-stage-" + (index + 1)} key={step.chapter}>
                <p className="practice-number">0{index + 1} / 03</p>
                <h3>{step[lang][0]}</h3>
                <p className="practice-description">{step[lang][1]}</p>
                {hasProject && <a className="editorial-arrow-link" href={localizedPath("/projects/" + slug, lang) + "#case-" + step.chapter}>
                  {en ? "Read this stage" : "Baca tahap ini"}<FiArrowUpRight aria-hidden="true" />
                </a>}
              </article>
            ))}
          </div>
          <div className="workbench" ref={stage} data-phase={phase} data-renderer={ready && live ? "webgl" : "still"}>
            <div className="workbench-top">
              <span>Ranah Insight</span>
              <span className="workbench-counter" aria-hidden="true">0{phase + 1}/03</span>
              {motionAllowed && !unavailable && <button type="button" className="workbench-pause" onClick={togglePause}>
                {paused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
                {paused ? (en ? "Resume motion" : "Lanjutkan gerak") : (en ? "Pause motion" : "Jeda gerak")}
              </button>}
            </div>
            <div className="workbench-visual" aria-hidden="true">
              <div className="workbench-light" />
              <Image src={"/images/workbench/ranah-" + lang + "-" + phase + ".webp"}
                className="workbench-still" alt="" fill unoptimized />
              {live && <motion.div className="workbench-canvas" initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: .2 }}>
                <SceneBoundary onUnavailable={disableScene}>
                  <Scene lang={lang} phase={phase} seek={seek} immediate={immediate}
                    onReady={() => setReady(true)} onUnavailable={disableScene} />
                </SceneBoundary>
              </motion.div>}
            </div>
            <div className="workbench-bottom">
              <div className="workbench-stages" role="group" aria-label={en ? "Project stages" : "Tahap proyek"}>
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
