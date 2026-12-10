"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import DeelDisplayWorld from "./DeelDisplayWorld";
import type { DeelDisplayWorldProps } from "./DeelDisplayWorld";

type DeelDisplaySceneProps = Omit<DeelDisplayWorldProps, "cell"> & { active: boolean; compact: boolean };

export default function DeelDisplayScene({ active, compact, ...world }: DeelDisplaySceneProps) {
  return (
    <Canvas
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 32, near: 0.05, far: 40, position: world.framing.position }}
      frameloop={active ? "always" : "never"}
    >
      <ambientLight intensity={0.2} />
      <directionalLight position={[-3.4, 2.6, 2.2]} intensity={2.6} color="#ffe2b8" />
      <directionalLight position={[3, 1.2, -3.2]} intensity={1.2} color="#b4c3e6" />
      <directionalLight position={[0.5, -2.5, 2]} intensity={0.35} color="#ffd9a8" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#ffe7c7" position={[-2, 2.5, 3]} scale={[4, 1.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#9db8ff" position={[3, 0.5, -3]} scale={[2, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.6} color="#c8a35c" position={[0, -3, 1.5]} scale={2} target={[0, 0, 0]} />
      </Environment>
      <DeelDisplayWorld {...world} cell={compact ? 30 : 18} />
    </Canvas>
  );
}
