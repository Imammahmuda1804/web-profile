"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useCallback, useEffect, useRef, useState } from "react";
import { MathUtils } from "three";
import { Circuit, KeySwitches, Plotter, ContactShadow } from "./DecorationModels";

const scenes = {
  circuit: { Model: Circuit, start: [.44, 5.25, 2.7], end: [-.78, 2.95, 5.25], focus: .10, shadow: [1.97, 1.1] },
  plotter: { Model: Plotter, start: [.82, 3.9, 5.8], end: [-.57, 3.1, 5.9], focus: .45, shadow: [1.85, 1.24] },
  switches: { Model: KeySwitches, start: [.84, 3.05, 5.6], end: [-.58, 2.35, 5.45], focus: .54, shadow: [1.8, 1.02] },
};

function Camera({ config, progress, playheadRef, onReady, onLost }) {
  const initialized = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => progress.on("change", invalidate), [progress, invalidate]);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost, { once: true });
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);

  useFrame(({ camera, size }, delta) => {
    const target = MathUtils.clamp(progress.get(), 0, 1);
    const current = initialized.current ? MathUtils.damp(playheadRef.current, target, 12, Math.min(delta, .07)) : target;
    const moving = Math.abs(target - current) > .0005;
    const t = moving ? current : target;
    playheadRef.current = t;

    const [startAngle, startY, startRadius] = config.start;
    const [endAngle, endY, endRadius] = config.end;
    const angle = MathUtils.lerp(startAngle, endAngle, t);
    const radius = MathUtils.lerp(startRadius, endRadius, t) - .28 * Math.sin(Math.PI * t);
    const fit = Math.max(1, 1.75 * size.height / Math.max(1, size.width));
    camera.position.set(Math.sin(angle) * radius * fit, MathUtils.lerp(startY, endY, t) * fit, Math.cos(angle) * radius * fit);
    camera.lookAt(0, config.focus, 0);

    if (!initialized.current) {
      initialized.current = true;
      onReady(true);
    }
    if (moving) invalidate();
  }, -1);

  return null;
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onLost(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function DecorationScene({ kind, progress, visible }) {
  const config = scenes[kind];
  const Model = config.Model;
  const playheadRef = useRef(.5);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const onLost = useCallback(() => setLost(true), []);
  if (lost) return null;

  return (
    <div className="scroll-decoration-canvas" data-decoration-ready={ready}>
      <SceneBoundary onLost={onLost}>
        <Canvas frameloop="demand" dpr={[1, 1.35]} camera={{ fov: 33, near: .1, far: 25 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} fallback={null}>
          <ambientLight intensity={.98} />
          <directionalLight position={[-3.6, 6, 4.7]} intensity={2.35} color="#eff6ff" />
          <directionalLight position={[3, 3, -4]} intensity={1.15} color="#a3c5ff" />
          <Camera config={config} progress={progress} playheadRef={playheadRef} onReady={setReady} onLost={onLost} />
          <ContactShadow {...{ scale: config.shadow, playheadRef }} />
          <Model playheadRef={playheadRef} visible={visible} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
