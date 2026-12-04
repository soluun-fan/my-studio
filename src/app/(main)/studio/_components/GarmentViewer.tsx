"use client";

import type { FabricId } from "@/types/fabric";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useRef } from "react";
import type { ComponentRef } from "react";
import { VIEWER } from "@/lib/constants";
import type { CameraView, MannequinDisplay, MannequinPose } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import { cameraPosition } from "../_features/cameraPosition";
import { useGarmentGeometry } from "../_features/useGarmentGeometry";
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
  mannequinDisplay: MannequinDisplay;
  mannequinPose: MannequinPose;
  view: CameraView;
  viewRequest: number;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

export default function GarmentViewer(props: GarmentViewerProps) {
  const { spec, pattern, fabricHex, material, view, viewRequest } = props;
  const arms = useMannequinArms(spec.measurements, props.mannequinDisplay, props.mannequinPose);
  const garment = useGarmentGeometry(spec, pattern, arms);
  const body = useMannequinGeometry(spec.measurements, garment.profile.hemY);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  // Frame the whole dress form, from the finial down to the tripod feet on the floor.
  const centerY = (garment.profile.neckY + 0.15) / 2;
  const isDetail = view === "detail" && !props.isExploded;

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: cameraPosition("front", centerY), fov: VIEWER.fov, near: 0.008, far: 20 }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
    >
      {/* Soft studio fill baked into a local environment map (no download): wraps light round folds, gives fabric sheen. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={0.8} position={[0.5, 2.6, 3]} scale={[3, 2, 1]} />
        <Lightformer form="rect" intensity={0.3} position={[-3, 1.6, 0.8]} scale={[2.5, 2, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#ffe8d6" position={[3, 1.4, -1.5]} scale={[2.5, 2, 1]} />
        <Lightformer form="ring" intensity={0.3} position={[0, 3.5, -2.5]} scale={2} />
      </Environment>
      <hemisphereLight args={["#ffffff", "#1f2b25", 0.15]} />
      {/* 3-point lighting. Key: high front-right, casts the soft self-shadows (folds, arms on the form, sleeves). */}
      <directionalLight
        position={[2.2, 3.2, 2.2]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-1.1}
        shadow-camera-right={1.1}
        shadow-camera-top={1.9}
        shadow-camera-bottom={-0.2}
        shadow-bias={-0.0002}
        shadow-normalBias={0.012}
        shadow-radius={6}
      />
      {/* Fill: low front-left, soft and shadowless, lifts the shadow side without flattening it. */}
      <directionalLight position={[-2.4, 1.4, 2]} intensity={0.35} color="#e8eef8" />
      {/* Rim: behind and above, warm, outlines shoulders and sleeves against the dark backdrop. */}
      <directionalLight position={[-1.2, 2.8, -2.6]} intensity={1.1} color="#ffe2c8" />

      <MannequinModel profile={body.profile} torso={body.torso} tapes={body.tapes} display={props.mannequinDisplay} arms={arms} />
      <GarmentModel
        garment={garment}
        body={body.profile}
        arms={arms}
        material={material}
        isInspecting={isDetail}
        fabricHex={fabricHex}
        isExploded={props.isExploded}
        selectedPiece={props.selectedPiece}
        onPick={props.onPick}
      />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.6} scale={2.6} blur={2.4} far={1.8} />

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
