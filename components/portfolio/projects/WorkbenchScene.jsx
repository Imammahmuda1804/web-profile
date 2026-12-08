"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BoxGeometry, CanvasTexture, Color, MathUtils, Object3D, SRGBColorSpace, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const cameraStops = [
  new Vector3(3.5, 2.35, 5.75),
  new Vector3(.65, 1.83, 5.12),
  new Vector3(-2.9, 3.1, 4.6),
];
const targetStops = [
  new Vector3(0, .72, .04),
  new Vector3(0, .88, -.34),
  new Vector3(0, .6, .1),
];
const keys = [
  ["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "•"],
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "←"],
  ["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "|"],
  ["caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "↵"],
  ["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift"],
];
const screenCopy = {
  id: [
    ["PETA KEBUTUHAN", "Wisatawan", "Admin", "Jelajahi ulasan", "Kelola destinasi"],
    ["BANGUN FITUR", "Next.js", "NestJS", "Flutter", "Aplikasi web", "API", "Aplikasi mobile"],
    ["UJI ALUR", "Web wisatawan", "Web admin", "Aplikasi mobile", "48 skenario"],
  ],
  en: [
    ["REQUIREMENTS", "Travelers", "Admins", "Explore reviews", "Manage destinations"],
    ["IMPLEMENTATION", "Next.js", "NestJS", "Flutter", "Web application", "API", "Mobile app"],
    ["TEST COVERAGE", "Traveler web", "Admin web", "Mobile app", "48 scenarios"],
  ],
};

function texture(draw, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const result = new CanvasTexture(canvas);
  result.colorSpace = SRGBColorSpace;
  result.anisotropy = 4;
  return result;
}

function screenTexture(lang, phase) {
  return texture((ctx, w, h) => {
    const [title, ...labels] = screenCopy[lang][phase];
    ctx.fillStyle = "#10221f";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1a322b";
    ctx.fillRect(0, 0, w, 60);
    [0, 1, 2].forEach((i) => {
      ctx.fillStyle = ["#efaa86", "#b2c4a0", "#789184"][i];
      ctx.beginPath();
      ctx.arc(30 + i * 19, 30, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#d6e3d6";
    ctx.font = "600 18px monospace";
    ctx.fillText("RANAH INSIGHT / CAPSTONE", 107, 37);
    ctx.fillStyle = "#f8e1c9";
    ctx.font = "700 33px system-ui";
    ctx.fillText(title, 34, 120);

    if (phase < 2) {
      const count = phase === 0 ? 2 : 3;
      const gap = 17;
      const cellWidth = (w - 68 - gap * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const x = 34 + i * (cellWidth + gap);
        ctx.fillStyle = "#243d34";
        ctx.fillRect(x, 161, cellWidth, 130);
        ctx.fillStyle = "#efaa86";
        ctx.fillRect(x + 18, 182, 23, 4);
        ctx.fillStyle = "#fbefdc";
        ctx.font = "700 27px system-ui";
        ctx.fillText(labels[i], x + 18, 231);
        ctx.fillStyle = "#cbd6ca";
        ctx.font = "18px system-ui";
        ctx.fillText(labels[i + count], x + 18, 264);
      }
    } else {
      [22, 20, 6].forEach((number, i) => {
        const y = 158 + i * 59;
        ctx.fillStyle = "#cbd6ca";
        ctx.font = "21px system-ui";
        ctx.fillText(labels[i], 35, y + 22);
        ctx.fillStyle = "#243d34";
        ctx.fillRect(272, y + 4, 344, 16);
        ctx.fillStyle = i === 0 ? "#efaa86" : "#93b798";
        ctx.fillRect(272, y + 4, number / 22 * 344, 16);
        ctx.fillStyle = "#fbefdc";
        ctx.font = "700 22px monospace";
        ctx.fillText(String(number), 635, y + 21);
      });
      ctx.fillStyle = "#efaa86";
      ctx.font = "700 32px system-ui";
      ctx.fillText(labels[3], 34, 377);
    }
    ctx.strokeStyle = "#496356";
    ctx.beginPath();
    ctx.moveTo(34, h - 50);
    ctx.lineTo(w - 34, h - 50);
    ctx.stroke();
    ctx.fillStyle = "#d4e3d1";
    ctx.font = "16px monospace";
    ctx.fillText("0" + (phase + 1) + " / 03", 34, h - 21);
  }, 768, 480);
}

function keycapsTexture() {
  return texture((ctx, w, h) => {
    ctx.fillStyle = "#242d2a";
    ctx.fillRect(0, 0, w, h);
    ctx.font = "600 25px system-ui";
    ctx.textAlign = "center";
    keys.forEach((row, y) => {
      const cell = (w - 24) / row.length;
      row.forEach((key, x) => {
        const left = 12 + cell * x;
        const top = 10 + 59 * y;
        ctx.fillStyle = "#17201d";
        ctx.beginPath();
        ctx.roundRect(left + 3, top + 3, cell - 6, 53, 4);
        ctx.fill();
        ctx.fillStyle = "#c2cbc4";
        ctx.fillText(key, left + cell * .5, top + 37);
      });
    });
    ctx.fillStyle = "#17201d";
    [[12, 118], [138, 134], [280, 436], [724, 126], [858, 153]].forEach(([x, width]) => ctx.fillRect(x, 309, width, 45));
  }, 1024, 367);
}

function CameraRig({ seek, immediate, onFrame }) {
  const invalidate = useThree((state) => state.invalidate);
  const look = useRef(new Vector3().copy(targetStops[0]));
  const position = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);

  useEffect(() => seek.on("change", invalidate), [seek, invalidate]);

  useFrame(({ camera, size }, delta) => {
    const progress = MathUtils.clamp(seek.get(), 0, 1) * 2;
    const index = Math.min(1, Math.floor(progress));
    const blend = progress - index;
    position.lerpVectors(cameraStops[index], cameraStops[index + 1], blend);
    target.lerpVectors(targetStops[index], targetStops[index + 1], blend);
    const viewportAspect = size.width / Math.max(1, size.height);
    position.sub(target).multiplyScalar(1 + Math.max(0, 1.38 - viewportAspect) * .53).add(target);
    const factor = immediate.current ? 1 : Math.min(1, 1 - Math.exp(-8.5 * delta));
    camera.position.lerp(position, factor);
    look.current.lerp(target, factor);
    camera.lookAt(look.current);
    onFrame();
    if (camera.position.distanceToSquared(position) > .00003 || look.current.distanceToSquared(target) > .00003) invalidate();
  });
  return null;
}

function ContextMonitor({ onUnavailable }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onUnavailable, { once: true });
    return () => canvas.removeEventListener("webglcontextlost", onUnavailable);
  }, [canvas, onUnavailable]);
  return null;
}

function Hardware({ lang, phase }) {
  const model = useMemo(() => ({
    chassis: new RoundedBoxGeometry(3.3, .15, 2.2, 3, .065),
    lid: new RoundedBoxGeometry(3.22, 2.06, .15, 3, .066),
    glass: new RoundedBoxGeometry(3.04, 1.899, .048, 3, .021),
    trackpad: new RoundedBoxGeometry(1.05, .016, .48, 2, .007),
    key: new BoxGeometry(1, 1, 1),
    keyboard: keycapsTexture(),
    screens: [0, 1, 2].map((index) => screenTexture(lang, index)),
  }), [lang]);

  useEffect(() => () => {
    for (const part of [model.chassis, model.lid, model.glass, model.trackpad, model.key, model.keyboard, ...model.screens]) part.dispose();
  }, [model]);

  function placeKeys(instance) {
    if (!instance) return;
    const transform = new Object3D();
    let index = 0;
    keys.forEach((row, y) => {
      const spacing = 2.68 / row.length;
      row.forEach((_, x) => {
        transform.position.set(-1.34 + (x + .5) * spacing, .084, -.7 + y * .135);
        transform.scale.set(spacing - .015, .016, .118);
        transform.updateMatrix();
        instance.setMatrixAt(index++, transform.matrix);
      });
    });
    instance.instanceMatrix.needsUpdate = true;
  }

  return (
    <group position={[0, -.22, 0]}>
      <mesh geometry={model.chassis}>
        <meshStandardMaterial color="#5d7769" metalness={.54} roughness={.33} />
      </mesh>
      <instancedMesh args={[model.key, undefined, keys.flat().length]} ref={placeKeys}>
        <meshStandardMaterial color="#17231f" roughness={.86} />
      </instancedMesh>
      <mesh position={[0, .094, -.333]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.69, .961]} />
        <meshBasicMaterial map={model.keyboard} toneMapped={false} />
      </mesh>
      <mesh geometry={model.trackpad} position={[0, .086, .65]}>
        <meshStandardMaterial color="#839285" metalness={.62} roughness={.5} />
      </mesh>
      <mesh position={[0, .065, -.96]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[.085, .085, 2.45, 16]} />
        <meshStandardMaterial color="#28362f" metalness={.55} roughness={.6} />
      </mesh>
      <group position={[0, .09, -.96]} rotation={[-.24, 0, 0]}>
        <mesh geometry={model.lid} position={[0, 1.01, 0]}>
          <meshStandardMaterial color="#556f61" metalness={.57} roughness={.33} />
        </mesh>
        <mesh geometry={model.glass} position={[0, 1.015, .072]}>
          <meshStandardMaterial color="#111a17" metalness={.18} roughness={.43} />
        </mesh>
        <mesh position={[0, 1.01, .1]}>
          <planeGeometry args={[2.88, 1.8]} />
          <meshBasicMaterial map={model.screens[phase]} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.948, .098]}>
          <circleGeometry args={[.023, 18]} />
          <meshBasicMaterial color="#9dbaaf" />
        </mesh>
      </group>
      <mesh position={[0, -.054, 1.105]}>
        <planeGeometry args={[.37, .018]} />
        <meshBasicMaterial color="#21352e" />
      </mesh>
      {[-1, 1].map((side) => <group key={side} position={[side * 1.65, -.004, -.57]} rotation={[0, side * Math.PI / 2, 0]}>
        {[-.19, .02].map((offset) => <mesh key={offset} position={[offset, 0, .001]}>
          <planeGeometry args={[.128, .036]} />
          <meshBasicMaterial color="#121d18" />
        </mesh>)}
      </group>)}
    </group>
  );
}

export default function WorkbenchScene({ lang, phase, seek, immediate, onReady, onUnavailable }) {
  const firstFrame = useRef(false);
  function onFrame() {
    if (firstFrame.current) return;
    firstFrame.current = true;
    onReady();
  }

  return (
    <Canvas frameloop="demand" dpr={[1, 1.35]} camera={{ position: cameraStops[0].toArray(), fov: 38, near: .1, far: 30 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      onCreated={({ gl }) => gl.setClearColor(new Color("#17312b"), 0)}>
      <ambientLight intensity={1.55} color="#d7e6dc" />
      <directionalLight position={[-3, 5, 6]} intensity={2.6} color="#fff0db" />
      <directionalLight position={[5, 1, -4]} intensity={1.55} color="#9bc4a9" />
      <Hardware lang={lang} phase={phase} />
      <CameraRig seek={seek} immediate={immediate} onFrame={onFrame} />
      <ContextMonitor onUnavailable={onUnavailable} />
    </Canvas>
  );
}
