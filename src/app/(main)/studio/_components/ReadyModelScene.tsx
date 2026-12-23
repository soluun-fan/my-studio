"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { NeutralToneMapping } from "three";
import ReadyModel from "./ReadyModel";

/**
 * The owner's finished хантааз model on its dress form (D-99), in a view of its own: shown as it was made, apart from the
 * studio's simulated garment, so it is never taken for the simulation's result.
 */
export default function ReadyModelScene() {
  return (
    <Canvas shadows camera={{ fov: 26, position: [-0.78, -0.15, 1.73], near: 0.05, far: 20 }} gl={{ toneMapping: NeutralToneMapping }}>
      <color attach="background" args={["#b9b2a8"]} />
      <hemisphereLight args={["#fff8ee", "#6d655c", 0.9]} />
      <directionalLight position={[-1.2, 1.6, 2]} intensity={2.2} castShadow />
      <directionalLight position={[1.4, 1.3, -2]} intensity={1.2} />
      <directionalLight position={[2.2, 0.4, 0.6]} intensity={0.6} />
      <Suspense fallback={null}><ReadyModel /></Suspense>
      <OrbitControls makeDefault target={[0, -0.27, 0]} enablePan={false} minDistance={0.35} maxDistance={3} />
    </Canvas>
  );
}
