"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useRef } from "react";
import type { Group } from "three";
import { steadyShadowFilter } from "../_features/steadyShadowFilter";
import { useLightsFollowView } from "../_features/useLightsFollowView";

// Before any material of the viewer is compiled.
steadyShadowFilter();

/**
 * A photo studio that turns with the viewer: one large main light from the upper left rakes across the cloth, so every fold has a lit and
 * a shaded side, and weak fills keep the shade readable. Front, side and back are lit alike because the lights keep
 * their place beside the camera. Neutral lights only: a tinted one dyes the side it reaches, so the back read tan beside a grey front.
 */
export default function StudioLights() {
  const rig = useRef<Group>(null);
  useLightsFollowView(rig);
  return (
    <>
      <hemisphereLight args={["#ffffff", "#8a8a8a", 0.75]} />
      {/* What shiny cloth mirrors: broad soft boxes. Small ones showed on satin as thin white lines. */}
      <Environment resolution={256} frames={1} environmentIntensity={0.6}>
        <Lightformer position={[-4, 3, 3]} scale={[5, 6, 1]} intensity={1.6} target={[0, 1, 0]} />
        <Lightformer position={[5, 1.5, 1]} scale={[3, 6, 1]} intensity={0.7} target={[0, 1, 0]} />
        <Lightformer position={[0, 6, 0]} scale={[6, 6, 1]} intensity={0.8} target={[0, 1, 0]} />
        <Lightformer position={[0, 2, -6]} scale={[8, 5, 1]} intensity={0.5} target={[0, 1, 0]} />
      </Environment>
      <group ref={rig}>
        {/* Bias ≈ 4 mm: the inside of a piece faces away from its normal, so normalBias pushes it into its own shadow there. */}
        <directionalLight
          position={[-2.6, 2.7, 1.9]}
          intensity={3.7}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-radius={5}
          shadow-camera-left={-1.2}
          shadow-camera-right={1.2}
          shadow-camera-top={1.4}
          shadow-camera-bottom={-1.4}
          shadow-camera-near={0.1}
          shadow-camera-far={8}
          shadow-normalBias={0.0015}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[2.4, 1.2, 2.2]} intensity={0.5} />
        <directionalLight position={[1.6, 2.2, -2.4]} intensity={0.7} />
      </group>
    </>
  );
}
