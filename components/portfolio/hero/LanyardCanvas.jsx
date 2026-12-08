"use client";

import { Component, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import StaticIdCard from "./StaticIdCard";

const query = "(prefers-reduced-motion: no-preference) and (pointer: fine)";
const motionAllowed = () => window.matchMedia(query).matches;
function subscribe(callback) {
  const media = window.matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const Lanyard = dynamic(() => import("./Lanyard"), { ssr: false });

class LanyardBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onUnavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function LanyardCanvas({ name, lang }) {
  const container = useRef(null);
  const ready = useSyncExternalStore(subscribe, motionAllowed, () => false);
  const [supported, setSupported] = useState(false);
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState(false);
  const [finished, setFinished] = useState(false);
  const showCanvas = ready && supported && !error;

  useEffect(() => {
    if (!ready) return;
    const frame = requestAnimationFrame(() => {
      const context = document.createElement("canvas").getContext("webgl2");
      setSupported(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  useEffect(() => {
    if (!showCanvas) return;
    let inView = true;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    observer.observe(container.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [showCanvas]);

  return <div ref={container} className="cover-lanyard" data-lanyard={showCanvas && finished ? "interactive" : "still"}>
    <div className="cover-lanyard-poster"><StaticIdCard name={name} /></div>
    {showCanvas && <LanyardBoundary onUnavailable={() => setError(true)}>
      <div className="cover-lanyard-live" aria-hidden="true">
        <Lanyard paused={!visible} onReady={setFinished} onUnavailable={() => setError(true)} />
      </div>
    </LanyardBoundary>}
    {showCanvas && finished && <p className="cover-lanyard-hint">{lang === "en" ? "Drag the badge" : "Tarik kartu"}</p>}
  </div>;
}
