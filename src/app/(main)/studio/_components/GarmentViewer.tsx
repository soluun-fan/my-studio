"use client";

import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useRef } from "react";
import type { ComponentRef } from "react";
import { VIEWER } from "@/lib/constants";
import type { CameraView } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import { cameraPosition } from "../_features/cameraPosition";
import { useGarmentGeometry } from "../_features/useGarmentGeometry";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";
import CameraRig from "./CameraRig";
import GarmentModel from "./GarmentModel";
import MannequinModel from "./MannequinModel";

type GarmentViewerProps = {
  spec: GarmentSpec;
  pattern: DraftedPattern;
  fabricHex: string;
  view: CameraView;
  viewRequest: number;
  isExploded: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

export default function GarmentViewer(props: GarmentViewerProps) {
  const { spec, pattern, fabricHex, view, viewRequest } = props;
  const garment = useGarmentGeometry(spec, pattern);
  const body = useMannequinGeometry(spec.measurements, garment.profile.hemY);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const centerY = (garment.profile.neckY + garment.profile.hemY) / 2;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: cameraPosition("front", centerY), fov: VIEWER.fov, near: 0.05, far: 20 }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
    >
      <hemisphereLight args={["#ffffff", "#3b2f29", 0.9]} />
      <directionalLight
        position={[1.6, 3, 2.4]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-2.2, 2, -1.8]} intensity={0.9} color="#ffe4d2" />
      <directionalLight position={[-1.5, 1, 2.5]} intensity={0.45} />

      <MannequinModel profile={body.profile} torso={body.torso} />
      <GarmentModel
        garment={garment}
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
        minDistance={1.1}
        maxDistance={5.5}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 + 0.05}
      />
      <CameraRig view={view} request={viewRequest} centerY={centerY} isExploded={props.isExploded} controls={controls} />
    </Canvas>
  );
}
