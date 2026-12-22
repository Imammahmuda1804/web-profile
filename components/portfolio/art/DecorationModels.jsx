"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { CatmullRomCurve3, Vector3 } from "three";

const blue = "#4e94e8";
const copper = "#c88b53";
const steel = "#a4b8d0";
const dark = "#263c59";

function Block({ at, size, color, metalness = .16 }) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={.52} />
    </mesh>
  );
}

export function ContactShadow({ scale, playheadRef }) {
  const ref = useRef(null);
  useFrame(() => {
    ref.current.position.x = .22 * (playheadRef.current - .5);
  });
  return (
    <group ref={ref}>
      {[1, 1.09, 1.17].map((radius, index) => (
        <mesh key={radius} position={[0, -.04 + index * .003, .085]} rotation-x={-Math.PI / 2} scale={[...scale, 1]}>
          <circleGeometry args={[radius, 40]} />
          <meshBasicMaterial color="#101e33" transparent opacity={index === 0 ? .12 : .045} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// Board inventory: substrate, four mounting rings, processor and lid,
// four pin banks, breakout traces, passive components and edge connectors.
const pinOffsets = [-.43, -.33, -.23, -.13, -.03, .07, .17, .27, .37, .47];
const routes = [
  [[-.58, -.35], [-.96, -.35], [-.96, -.92], [-1.46, -.92]],
  [[-.58, -.17], [-1.09, -.17], [-1.09, -.72], [-1.46, -.72]],
  [[-.58, .02], [-1.24, .02], [-1.24, -.52], [-1.46, -.52]],
  [[-.58, .19], [-1.1, .19], [-1.1, .68], [-1.46, .68]],
  [[-.58, .36], [-.89, .36], [-.89, .88], [-1.46, .88]],
  [[.58, -.34], [.93, -.34], [.93, -.83], [1.5, -.83]],
  [[.58, -.13], [1.13, -.13], [1.13, -.64], [1.5, -.64]],
  [[.58, .11], [1.13, .11], [1.13, .53], [1.5, .53]],
  [[.58, .31], [.93, .31], [.93, .74], [1.5, .74]],
  [[-.32, .5], [-.32, .97], [-.48, .97], [-.48, 1.12]],
  [[-.12, .5], [-.12, .85], [.02, .85], [.02, 1.12]],
  [[.32, .5], [.32, 1.02], [.53, 1.02], [.53, 1.12]],
];
const signalRoute = routes[7];
const signalLengths = signalRoute.slice(1).map(([x, z], i) => Math.hypot(x - signalRoute[i][0], z - signalRoute[i][1]));
const signalLength = signalLengths.reduce((sum, length) => sum + length, 0);

function Trace({ points }) {
  return points.slice(1).map(([x, z], i) => {
    const [px, pz] = points[i];
    return <Block key={i} at={[(x + px) / 2, .185, (z + pz) / 2]}
      size={[Math.abs(x - px) + .026, .01, Math.abs(z - pz) + .026]} color={copper} metalness={.45} />;
  });
}

export function Circuit({ visible }) {
  const ref = useRef(null);
  const clock = useRef(0);
  const paused = useRef(false);
  const cooldown = useRef(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const toggle = document.querySelector("[data-ambient-paused]");
    const sync = () => {
      paused.current = document.hidden || toggle?.dataset.ambientPaused === "true";
      invalidate();
    };
    const observer = new MutationObserver(sync);
    if (toggle) observer.observe(toggle, { attributeFilter: ["data-ambient-paused"] });
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [invalidate]);

  useEffect(() => { invalidate(); }, [visible, invalidate]);
  useEffect(() => () => clearTimeout(cooldown.current), []);

  useFrame((_, delta) => {
    const signal = ref.current;
    const active = visible && !paused.current && cooldown.current === null;
    if (!active) return;
    clock.current += Math.min(delta, .06);
    const t = Math.min(1, clock.current / 2.25);
    signal.visible = t < 1;
    if (t === 1) {
      clock.current = 0;
      cooldown.current = setTimeout(() => {
        cooldown.current = null;
        invalidate();
      }, 3350);
      return;
    }
    let remaining = t * signalLength;
    for (let i = 0; i < signalLengths.length; i++) {
      if (remaining <= signalLengths[i]) {
        const [x, z] = signalRoute[i];
        const [nextX, nextZ] = signalRoute[i + 1];
        const fraction = remaining / signalLengths[i];
        signal.position.set(x + (nextX - x) * fraction, .208, z + (nextZ - z) * fraction);
        break;
      }
      remaining -= signalLengths[i];
    }
    invalidate();
  });

  return (
    <>
      <Block at={[0, .11, 0]} size={[3.58, .14, 2.38]} color="#173b4b" />
      <Block at={[0, .177, 0]} size={[3.49, .008, 2.29]} color="#24546a" />
      {routes.map((points, i) => <Trace key={i} points={points} />)}
      {[-1.61, 1.61].flatMap((x) => [-1.02, 1.02].map((z) => (
        <group key={x + "/" + z} position={[x, .186, z]}>
          <mesh rotation-x={-Math.PI / 2}>
            <ringGeometry args={[.059, .098, 18]} />
            <meshStandardMaterial color={copper} metalness={.45} />
          </mesh>
          <mesh position={[0, -.001, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[.059, 18]} />
            <meshBasicMaterial color="#142c3a" />
          </mesh>
        </group>
      )))}
      <Block at={[0, .228, 0]} size={[1.16, .10, 1.02]} color="#14263d" />
      <Block at={[0, .30, 0]} size={[.88, .05, .75]} color={steel} metalness={.45} />
      <Block at={[0, .329, 0]} size={[.69, .016, .56]} color="#547a9f" metalness={.3} />
      <Block at={[-.246, .34, -.19]} size={[.046, .01, .046]} color="#e4f3ff" />
      {pinOffsets.map((offset) => (
        <group key={offset}>
          <Block at={[-.596, .199, offset * .85]} size={[.21, .022, .034]} color={copper} metalness={.5} />
          <Block at={[.596, .199, offset * .85]} size={[.21, .022, .034]} color={copper} metalness={.5} />
          <Block at={[offset, .199, -.55]} size={[.034, .022, .17]} color={copper} metalness={.5} />
          <Block at={[offset, .199, .55]} size={[.034, .022, .17]} color={copper} metalness={.5} />
        </group>
      ))}
      {[-.83, -.64, .53, .74].map((z) => <Block key={z} at={[1.55, .222, z]} size={[.16, .075, .09]} color="#a89878" />)}
      {[-.92, -.72, -.52, .68, .88].map((z) => <Block key={z} at={[-1.46, .22, z]} size={[.14, .07, .10]} color="#33435b" />)}
      {[-.54, -.33, -.12, .09, .3, .51].map((x) => (
        <Block key={x} at={[x, .221, 1.09]} size={[.083, .068, .16]} color="#a89878" />
      ))}
      <mesh ref={ref} visible={false}>
        <sphereGeometry args={[.039, 12, 8]} />
        <meshBasicMaterial color="#98dcff" />
      </mesh>
    </>
  );
}

// Plotter inventory: base, paper and clips, anchored rails, gantry,
// carriage and bushings, pen clamp, nib, motor housings and feed rollers.
const plotPoints = Array.from({ length: 129 }, (_, i) => {
  const a = i / 128 * Math.PI * 2;
  const radius = .72 + .19 * Math.cos(6 * a);
  return new Vector3(Math.cos(a) * radius * 1.14, .194, Math.sin(a) * radius * .79);
});
const plotPositions = new Float32Array(plotPoints.flatMap((point) => point.toArray()));

function Rod({ at, radius, length, rotation, color = steel }) {
  return (
    <mesh position={at} rotation={rotation}>
      <cylinderGeometry args={[radius, radius, length, 16]} />
      <meshStandardMaterial color={color} metalness={.36} roughness={.48} />
    </mesh>
  );
}

export function Plotter({ playheadRef }) {
  const bridge = useRef(null);
  const pen = useRef(null);
  const ink = useRef(null);
  useFrame(() => {
    const progress = playheadRef.current * (plotPoints.length - 1);
    const index = Math.min(plotPoints.length - 2, Math.floor(progress));
    const a = plotPoints[index];
    const b = plotPoints[index + 1];
    const blend = progress - index;
    bridge.current.position.z = a.z + (b.z - a.z) * blend;
    pen.current.position.x = a.x + (b.x - a.x) * blend;
    ink.current.geometry.setDrawRange(0, index + 1);
  });
  return (
    <>
      <Block at={[0, .06, 0]} size={[3.44, .12, 2.42]} color="#57708e" />
      <Block at={[0, .139, 0]} size={[3.29, .044, 2.27]} color="#a7bdd4" />
      <Block at={[0, .174, 0]} size={[2.48, .034, 1.84]} color="#f1eee5" />
      {[-1.12, 1.12].flatMap((x) => [-.82, .82].map((z) => (
        <Block key={x + "/" + z} at={[x, .211, z]} size={[.18, .045, .17]} color="#344f6c" />
      )))}
      {[-1.46, 1.46].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Block at={[0, .23, 0]} size={[.28, .14, 2.15]} color={dark} />
          <Rod at={[0, .34, 0]} radius={.049} length={2.08} rotation={[Math.PI / 2, 0, 0]} />
          {[-.96, .96].map((z) => <Block key={z} at={[0, .39, z]} size={[.3, .21, .22]} color="#506b8e" />)}
        </group>
      ))}
      <line ref={ink}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[plotPositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#285db5" />
      </line>
      <group ref={bridge}>
        {[-1.46, 1.46].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Block at={[0, .48, 0]} size={[.34, .27, .32]} color={dark} />
            <Block at={[0, .65, 0]} size={[.19, .24, .19]} color="#7692af" />
          </group>
        ))}
        <Block at={[0, .78, 0]} size={[3.11, .17, .21]} color="#597596" />
        {[-.13, .13].map((z) => <Rod key={z} at={[0, .79, z]} radius={.026} length={3} rotation={[0, 0, Math.PI / 2]} />)}
        <group ref={pen}>
          <Block at={[0, .77, .03]} size={[.29, .245, .32]} color="#2a5481" />
          <Block at={[0, .525, 0]} size={[.19, .22, .18]} color="#466a99" />
          <Rod at={[0, .485, 0]} radius={.046} length={.51} color={dark} />
          <Rod at={[0, .251, 0]} radius={.024} length={.11} color={blue} />
        </group>
      </group>
    </>
  );
}

// Switch inventory: frame, contact plate, switch sockets, guide posts,
// coil springs, actuators, translucent shells, and corner fasteners.
const coil = new CatmullRomCurve3(Array.from({ length: 55 }, (_, i) => {
  const t = i / 54;
  const a = t * Math.PI * 8;
  return new Vector3(Math.cos(a) * .128, t * .43, Math.sin(a) * .128);
}));
const switchCenters = [-1.02, 0, 1.02];
const switchPeaks = [.26, .5, .74];

export function KeySwitches({ playheadRef }) {
  const caps = useRef([]);
  const springs = useRef([]);
  useFrame(() => {
    switchPeaks.forEach((peak, i) => {
      const press = Math.max(0, 1 - Math.abs(peak - playheadRef.current) / .17) ** 2;
      if (caps.current[i]) caps.current[i].position.y = .92 - press * .22;
      if (springs.current[i]) springs.current[i].scale.y = 1 - press * .49;
    });
  });
  return (
    <>
      <Block at={[0, .095, 0]} size={[3.44, .17, 1.76]} color="#35516c" />
      <Block at={[0, .198, 0]} size={[3.26, .06, 1.57]} color="#86a7c8" />
      {[-1.54, 1.54].flatMap((x) => [-.69, .69].map((z) => (
        <Rod key={x + "/" + z} at={[x, .238, z]} radius={.045} length={.03} color="#c3d3e3" />
      )))}
      {switchCenters.map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <Block at={[0, .29, 0]} size={[.81, .12, .86]} color={dark} />
          <Block at={[0, .362, 0]} size={[.62, .05, .67]} color="#50739a" />
          {[-.26, .26].flatMap((px) => [-.28, .28].map((z) => (
            <Block key={px + "/" + z} at={[px, .475, z]} size={[.065, .19, .065]} color="#91b4d6" />
          )))}
          <Rod at={[0, .43, 0]} radius={.147} length={.09} color="#6d8faf" />
          <mesh ref={(node) => { springs.current[i] = node; }} position={[0, .46, 0]}>
            <tubeGeometry args={[coil, 48, .0175, 7, false]} />
            <meshStandardMaterial color="#aac5dd" metalness={.53} roughness={.35} />
          </mesh>
          <group ref={(node) => { caps.current[i] = node; }} position={[0, .92, 0]}>
            <Block at={[0, -.085, 0]} size={[.19, .27, .21]} color={i === 1 ? "#437bd0" : "#7eabc9"} />
            <mesh position={[0, .02, 0]}>
              <boxGeometry args={[.86, .18, .9]} />
              <meshStandardMaterial color="#a8d4f9" transparent opacity={.25} depthWrite={false} roughness={.21} />
            </mesh>
            {[-.42, .42].map((edge) => (
              <group key={edge}>
                <Block at={[edge, .118, 0]} size={[.022, .034, .89]} color="#aacce9" />
                <Block at={[0, .118, edge]} size={[.85, .034, .022]} color="#aacce9" />
              </group>
            ))}
          </group>
        </group>
      ))}
    </>
  );
}
