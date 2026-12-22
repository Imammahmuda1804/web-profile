"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useRef, useState } from "react";
import { MathUtils } from "three";

const height = 1.72;
const levels = [0.48, 0.91, 1.34];
const extensionPeaks = [.32, .50, .68];
const sideSlots = [-.46, -.33, -.2, -.07, .06, .19, .32, .45];
const faceSlots = [-.41, -.26, -.11, .04, .19, .34];

function Block({ position, size, color, metalness = .2 }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={.53} />
    </mesh>
  );
}

function Tray() {
  return (
    <>
      <Block position={[0, 0, 0]} size={[2.32, .35, 1.22]} color="#4b6387" />
      <Block position={[0, 0, .615]} size={[2.34, .3, .03]} color="#8299b8" />
      {[-.87, .85].map((x) => <group key={x}>
        <Block position={[x, .014, .64]} size={[.26, .11, .026]} color="#233851" />
        <Block position={[x, .042, .664]} size={[.21, .024, .026]} color="#b5cde9" />
      </group>)}
      {faceSlots.map((x) => <Block key={x} position={[x, 0, .64]} size={[.086, .068, .014]} color="#233851" />)}
      <mesh position={[.57, .018, .646]}>
        <boxGeometry args={[.047, .042, .018]} />
        <meshStandardMaterial color="#70b8ff" emissive="#237af2" emissiveIntensity={.7} />
      </mesh>
    </>
  );
}

function Orbit({ progress, onReady, onUnavailable }) {
  const trays = useRef([]);
  const playback = useRef(null);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => progress.on("change", invalidate), [progress, invalidate]);
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onUnavailable, { once: true });
    return () => canvas.removeEventListener("webglcontextlost", onUnavailable);
  }, [gl, onUnavailable]);

  useFrame(({ camera, size }, delta) => {
    const target = MathUtils.clamp(progress.get(), 0, 1);
    const initial = playback.current === null;
    const position = initial ? target : MathUtils.damp(playback.current, target, 10, Math.min(delta, .06));
    const unsettled = Math.abs(target - position) > .0005;
    const time = unsettled ? position : target;
    playback.current = time;

    const yaw = MathUtils.lerp(.94, -.58, time);
    const focus = Math.sin(Math.PI * time);
    const aspect = size.width / Math.max(1, size.height);
    const distance = (6.55 - .95 * focus) * Math.max(1, 1.5 / aspect);
    camera.position.set(Math.sin(yaw) * distance, 3.36 - .82 * focus, Math.cos(yaw) * distance);
    camera.lookAt(0, .88, .07 + .11 * focus);

    trays.current.forEach((tray, index) => {
      if (!tray) return;
      const peak = extensionPeaks[index];
      tray.position.z = Math.max(0, 1 - Math.abs(time - peak) / .27) ** 2 * (.32 + .1 * index);
    });

    if (initial) onReady(true);
    if (unsettled) invalidate();
  });

  return (
    <>
      <ambientLight intensity={.82} />
      <directionalLight position={[-3, 6, 5]} intensity={2.2} color="#e0edff" />
      <directionalLight position={[3, 2, -4]} intensity={1.5} color="#a6c9ff" />
      <mesh position={[0, 0, 0]} rotation-x={-Math.PI / 2} scale={[1.54, .96, 1]}>
        <circleGeometry args={[1.09, 48]} />
        <meshBasicMaterial color="#10243d" transparent opacity={.13} depthWrite={false} />
      </mesh>
      <Block position={[0, .14, 0]} size={[2.82, .18, 1.66]} color="#708baa" />
      <Block position={[0, height - .05, 0]} size={[2.68, .1, 1.54]} color="#a5b9d3" />
      <Block position={[0, .94, -.7]} size={[2.52, 1.48, .09]} color="#344d70" />
      {[-1.27, 1.27].map((x) => (
        <group key={x} position={[x, .94, 0]}>
          <Block position={[0, 0, 0]} size={[.13, 1.48, 1.52]} color="#4b6488" />
          {sideSlots.map((z) => (
            <Block key={z} position={[Math.sign(x) * .071, .04, z]} size={[.014, .69, .046]} color="#253c5b" />
          ))}
        </group>
      ))}
      {levels.map((y, index) => (
        <group key={y} position={[0, y, 0]} ref={(node) => { trays.current[index] = node; }}>
          <Tray />
        </group>
      ))}
    </>
  );
}

class RackFallback extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function RackScene({ progress }) {
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  if (lost) return null;

  return (
    <div className="rack-renderer" data-rack-ready={ready}>
      <RackFallback>
        <Canvas frameloop="demand" dpr={[1, 1.25]} camera={{ fov: 31, near: .1, far: 25 }}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} fallback={null}>
          <Orbit progress={progress} onReady={setReady} onUnavailable={() => setLost(true)} />
        </Canvas>
      </RackFallback>
    </div>
  );
}
