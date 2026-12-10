"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { RefObject } from "react";
import type { DeelDraft } from "@/types/deel";
import StoryWorld from "./StoryWorld";

type StorySceneProps = { draft: DeelDraft; progress: RefObject<number>; reduced: boolean; active: boolean; compact: boolean };

/**
 * The story's WebGL canvas: warm key light from above left, a cool rim from behind, and soft studio panels (built
 * here, nothing downloaded) for the silk's sheen. Renders only while the story is on screen.
 */
export default function StoryScene({ draft, progress, reduced, active, compact }: StorySceneProps) {
  return (
    <Canvas
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 32, near: 0.05, far: 40, position: [0.9, -0.5, 4.6] }}
      frameloop={active ? "always" : "never"}
    >
      <ambientLight intensity={0.18} />
      <directionalLight position={[-3.4, 2.6, 2.2]} intensity={2.7} color="#ffe2b8" />
      <directionalLight position={[3, 1.2, -3.2]} intensity={1.1} color="#b4c3e6" />
      <directionalLight position={[0.5, -2.5, 2]} intensity={0.35} color="#ffd9a8" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#ffe7c7" position={[-2, 2.5, 3]} scale={[4, 1.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#9db8ff" position={[3, 0.5, -3]} scale={[2, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.6} color="#c8a35c" position={[0, -3, 1.5]} scale={2} target={[0, 0, 0]} />
      </Environment>
      <StoryWorld draft={draft} progress={progress} reduced={reduced} cell={compact ? 30 : 18} />
    </Canvas>
  );
}
