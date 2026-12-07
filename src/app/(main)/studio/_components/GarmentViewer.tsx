"use client";

import type { FabricId } from "@/types/fabric";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { ComponentRef } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { VIEWER } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { DrapedGarment } from "@/types/drape";
import type { CameraView, MannequinSettings } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import { cameraPosition } from "../_features/cameraPosition";
import { garmentProfile } from "../_features/garmentProfile";
import { useFabricTextures } from "../_features/useFabricTextures";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";
import { useMannequinRigs } from "../_features/useMannequinRigs";
import CameraRig from "./CameraRig";
import GarmentModel from "./GarmentModel";
import MannequinModel from "./MannequinModel";

type GarmentViewerProps = {
  /** The garment to draw and the body it was draped on; no garment until the first one is ready. */
  scene: { spec: GarmentSpec; pattern: DraftedPattern; mannequin: MannequinSettings; garment: DrapedGarment | null };
  fabricHex: string;
  material: FabricId;
  view: CameraView;
  viewRequest: number;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

export default function GarmentViewer(props: GarmentViewerProps) {
  const { scene, fabricHex, material, view, viewRequest } = props;
  const { spec, pattern, mannequin, garment } = scene;
  const { arms, plates } = useMannequinRigs(spec, pattern, mannequin);
  const profile = useMemo(() => garmentProfile(calcBodiceBlock(spec), spec.measurements), [spec]);
  const body = useMannequinGeometry(spec.measurements, profile.hemY, mannequin);
  // Drawn while the server drapes the first garment, not after it.
  const cloth = useFabricTextures(FABRIC_PRESETS[material].weave, fabricHex);
  const rib = useFabricTextures("rib", fabricHex);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const centerY = (profile.neckY + profile.hemY) / 2;
  const isDetail = view === "detail" && !props.isExploded;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: cameraPosition("front", centerY), fov: VIEWER.fov, near: 0.008, far: 20 }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
    >
      {/* Neutral lights only: a tinted one dyes the side it reaches, so the back read tan beside a grey front. */}
      <hemisphereLight args={["#ffffff", "#4a4a4a", 0.65]} />
      <Environment resolution={128} frames={1} environmentIntensity={0.35}>
        <Lightformer position={[-3, 3, 3]} scale={[3, 4, 1]} intensity={2} target={[0, 1, 0]} />
        <Lightformer position={[3, 2, -2]} scale={[3, 4, 1]} intensity={2} target={[0, 1, 0]} />
      </Environment>
      {/* Bias ≈ 4 mm: the inside of a piece faces away from its normal, so normalBias pushes it into its own shadow there. */}
      <directionalLight
        position={[1.6, 3, 2.4]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-1.4}
        shadow-camera-right={1.4}
        shadow-camera-top={1.4}
        shadow-camera-bottom={-1.4}
        shadow-camera-near={0.1}
        shadow-camera-far={8}
        shadow-normalBias={0.0015}
        shadow-bias={-0.0005}
      />
      {/* The back gets as much light as the front (back key + rim fill): with less it read darker and browner than
          the same cloth in front. */}
      <directionalLight position={[-2.2, 2, -1.8]} intensity={1.3} />
      <directionalLight position={[1.8, 1.4, -2.4]} intensity={0.7} />
      <directionalLight position={[-1.5, 1, 2.5]} intensity={0.45} />

      <MannequinModel figure={mannequin} display={mannequin.display} arms={arms} plates={plates} profile={body.profile} torso={body.torso} />
      {garment && cloth && rib && (
        <GarmentModel
          garment={garment}
          cloth={cloth}
          rib={rib}
          isInspecting={isDetail}
          isExploded={props.isExploded}
          selectedPiece={props.selectedPiece}
          onPick={props.onPick}
        />
      )}
      <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={2.4} blur={2.6} far={1.8} />

      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, centerY, 0]}
        enablePan={false}
        minDistance={isDetail ? 0.12 : 0.45}
        maxDistance={5.5}
        minPolarAngle={isDetail ? 1.1 : 0.35}
        maxPolarAngle={isDetail ? 1.8 : Math.PI / 2 + 0.05}
        minAzimuthAngle={isDetail ? -0.65 : -Infinity}
        maxAzimuthAngle={isDetail ? 0.65 : Infinity}
      />
      <CameraRig view={view} request={viewRequest} profile={profile} isExploded={props.isExploded} controls={controls} />
    </Canvas>
  );
}
