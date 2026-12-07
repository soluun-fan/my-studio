"use client";

import type { FabricId } from "@/types/fabric";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useRef } from "react";
import type { ComponentRef } from "react";
import { VIEWER } from "@/lib/constants";
import type { CameraView, MannequinSettings } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import { cameraPosition } from "../_features/cameraPosition";
import { useTeeDrape } from "../_features/useTeeDrape";
import { useArmPlates } from "../_features/useArmPlates";
import { useMannequinArms } from "../_features/useMannequinArms";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";
import CameraRig from "./CameraRig";
import GarmentModel from "./GarmentModel";
import MannequinModel from "./MannequinModel";

type GarmentViewerProps = {
  spec: GarmentSpec;
  pattern: DraftedPattern;
  fabricHex: string;
  material: FabricId;
  mannequin: MannequinSettings;
  view: CameraView;
  viewRequest: number;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

export default function GarmentViewer(props: GarmentViewerProps) {
  const { spec, pattern, fabricHex, material, view, viewRequest } = props;
  const arms = useMannequinArms(spec, pattern, props.mannequin);
  const plates = useArmPlates(spec, pattern, props.mannequin);
  const garment = useTeeDrape(spec, pattern, arms);
  const body = useMannequinGeometry(spec.measurements, garment.profile.hemY, props.mannequin);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const centerY = (garment.profile.neckY + garment.profile.hemY) / 2;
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
        shadow-bias={-0.00015}
      />
      {/* The back gets as much light as the front (back key + rim fill): with less it read darker and browner than
          the same cloth in front. */}
      <directionalLight position={[-2.2, 2, -1.8]} intensity={1.3} />
      <directionalLight position={[1.8, 1.4, -2.4]} intensity={0.7} />
      <directionalLight position={[-1.5, 1, 2.5]} intensity={0.45} />

      <MannequinModel figure={props.mannequin} display={props.mannequin.display} arms={arms} plates={plates} profile={body.profile} torso={body.torso} />
      <GarmentModel
        garment={garment}
        body={body.profile}
        arms={arms}
        plates={plates}
        material={material}
        isInspecting={isDetail}
        fabricHex={fabricHex}
        isExploded={props.isExploded}
        selectedPiece={props.selectedPiece}
        onPick={props.onPick}
      />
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
      <CameraRig view={view} request={viewRequest} profile={garment.profile} isExploded={props.isExploded} controls={controls} />
    </Canvas>
  );
}
