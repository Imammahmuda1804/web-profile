"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture, Environment, Lightformer } from "@react-three/drei";
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from "@react-three/rapier";
import { MeshLine, MeshLineMaterial } from "meshline";
import * as THREE from "three";
import { defaultPortrait, portraits } from "@/lib/portfolioPortraits.mjs";

const cardPath = "/card.glb";
const creamPortrait = portraits.find(({ tone }) => tone === "paper").src;
extend({ MeshLine, MeshLineMaterial });

function ContextWatch({ onUnavailable }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onUnavailable, { once: true });
    return () => canvas.removeEventListener("webglcontextlost", onUnavailable);
  }, [canvas, onUnavailable]);
  return null;
}

function makeCardTexture(images) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  context.fillStyle = "#f1ede3";
  context.fillRect(0, 0, 1024, 1024);
  images.forEach((image, index) => {
    const scale = Math.max(512 / image.width, 768 / image.height);
    const w = 512 / scale;
    const h = 768 / scale;
    context.drawImage(image, (image.width - w) * .5, (image.height - h) * .29, w, h, index * 512, 0, 512, 768);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  return texture;
}

export default function Lanyard({
  position = [0, 0, 23],
  gravity = [0, -40, 0],
  fov = 17,
  transparent = true,
  paused = false,
  onReady,
  onUnavailable,
}) {
  return (
    <div className="relative z-0 w-full h-full touch-pan-y flex justify-center items-center">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={paused ? "never" : "always"}
        camera={{ position, fov }}
        gl={{ alpha: transparent, powerPreference: "low-power" }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1)}
      >
        <ContextWatch onUnavailable={onUnavailable} />
        <ambientLight intensity={Math.PI} />
        <Suspense fallback={null}>
          <Physics gravity={gravity} timeStep={1 / 60} paused={paused}>
            <Band onReady={onReady} />
          </Physics>
        </Suspense>
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}

function Band({ maxSpeed = 50, minSpeed = 0, onReady }) {
  const band = useRef();
  const fixed = useRef();
  const j1 = useRef();
  const j2 = useRef();
  const j3 = useRef();
  const card = useRef();
  const vec = new THREE.Vector3();
  const ang = new THREE.Vector3();
  const rot = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const segmentProps = {
    type: "dynamic",
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  };
  const { nodes, materials } = useGLTF(cardPath);
  const [blue, cream] = useTexture([defaultPortrait, creamPortrait]);
  const faceTexture = useMemo(() => makeCardTexture([blue.image, cream.image]), [blue, cream]);
  useEffect(() => () => faceTexture.dispose(), [faceTexture]);
  const [curve] = useState(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], false, "chordal")
  );
  const [dragged, drag] = useState(false);
  const [hovered, hover] = useState(false);
  const { width, height } = useThree((state) => state.size);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.5, 0]]);

  useEffect(() => { onReady?.(true); }, [onReady]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? "grabbing" : "grab";
      return () => void (document.body.style.cursor = "auto");
    }
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
    }
    if (fixed.current && card.current && j1.current && j2.current && j3.current && band.current) {
      [j1, j2].forEach((ref) => {
        if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation());
        const clampedDistance = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(ref.current.translation())));
        const speed = minSpeed + clampedDistance * (maxSpeed - minSpeed);
        ref.current.lerped.lerp(ref.current.translation(), 1 - Math.exp(-delta * speed));
      });
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped);
      curve.points[2].copy(j1.current.lerped);
      curve.points[3].copy(fixed.current.translation());
      band.current.setPoints(curve.getPoints(32));

      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
    }
  });

  return (
    <>
      <group position={[0, 4, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        {/* Keep the link masses close to the badge mass so the rope constraints hold. */}
        <RigidBody position={[0, -.98, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} mass={0.03} />
        </RigidBody>
        <RigidBody position={[0, -1.96, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} mass={0.03} />
        </RigidBody>
        <RigidBody position={[0, -2.94, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} mass={0.03} />
        </RigidBody>
        <RigidBody position={[0, -4.44, 0]} ref={card} {...segmentProps} type={dragged ? "kinematicPosition" : "dynamic"}>
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(event) => {
              event.target.releasePointerCapture(event.pointerId);
              drag(false);
            }}
            onPointerCancel={() => drag(false)}
            onLostPointerCapture={() => drag(false)}
            onPointerDown={(event) => {
              if (!card.current) return;
              event.target.setPointerCapture(event.pointerId);
              drag(new THREE.Vector3().copy(event.point).sub(vec.copy(card.current.translation())));
            }}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial map={faceTexture} map-anisotropy={8} clearcoat={.42} clearcoatRoughness={.22} roughness={.8} metalness={.13} />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>

      <mesh>
        <meshLine ref={band} attach="geometry" />
        <meshLineMaterial
          color="#acd5bc"
          resolution={[width, height]}
          lineWidth={.17}
        />
      </mesh>
    </>
  );
}
