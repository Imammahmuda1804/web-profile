"use client";

import { Component, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import StaticIdCard from "./StaticIdCard";

const Lanyard = dynamic(() => import("@/components/Lanyard"), {
  ssr: false,
});

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

export default function LanyardCanvas({ profile, badgeText, show3DLabel, hide3DLabel, dragHint }) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [webglOk, setWebglOk] = useState(false);
  const [enable3D, setEnable3D] = useState(false);

  useEffect(() => {
    const webgl = canUseWebGL();
    setWebglOk(webgl);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.innerWidth >= 1024;
    const cores = navigator.hardwareConcurrency || 4;
    const saveData = navigator.connection?.saveData === true;

    // Auto-enable 3D only on capable desktop devices with motion enabled
    if (webgl && isDesktop && !reducedMotion && cores > 2 && !saveData) {
      setEnable3D(true);
    }

    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const staticFallback = (
    <StaticIdCard
      profile={profile}
      badgeText={badgeText}
      show3DToggle={webglOk ? show3DLabel : null}
      onEnable3D={webglOk ? () => setEnable3D(true) : null}
    />
  );

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col items-center justify-center">
      {enable3D && webglOk ? (
        <WebGLErrorBoundary fallback={staticFallback}>
          <div className="relative w-full h-[440px] lg:h-[500px] rounded-2xl border border-border/60 bg-card/30 overflow-hidden">
            {inView ? (
              <Lanyard paused={!inView || tabHidden} />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                {staticFallback}
              </div>
            )}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span className="text-xs text-muted bg-background/80 backdrop-blur-sm px-2.5 py-1 rounded-full border border-border">
                {dragHint}
              </span>
              <button
                type="button"
                onClick={() => setEnable3D(false)}
                className="pointer-events-auto text-xs font-medium text-foreground bg-background/85 backdrop-blur-sm px-2.5 py-1 rounded-full border border-border hover:border-accent transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {hide3DLabel}
              </button>
            </div>
          </div>
        </WebGLErrorBoundary>
      ) : (
        staticFallback
      )}
    </div>
  );
}
