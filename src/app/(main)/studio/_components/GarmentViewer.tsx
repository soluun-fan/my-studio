"use client";

import type { FabricDye, FabricId } from "@/types/fabric";

import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { ComponentRef } from "react";
import { NeutralToneMapping } from "three";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { VIEWER } from "@/lib/constants";
import type { DrapedGarment } from "@/types/drape";
import type { CameraView, MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { GarmentSpec, PieceId } from "@/types/pattern";
import { cameraPosition } from "../_features/cameraPosition";
import { garmentFrame } from "../_features/garmentFrame";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useFabricTextures } from "../_features/useFabricTextures";
import CameraRig from "./CameraRig";
import DepthShading from "./DepthShading";
import GarmentModel from "./GarmentModel";
import LiveGarment from "./LiveGarment";
import MannequinModel from "./MannequinModel";
import StudioFloor from "./StudioFloor";
import StudioLights from "./StudioLights";

type GarmentViewerProps = {
  /** The garment to draw and the mannequin it was draped on; null until the first ones are ready. */
  scene: { spec: GarmentSpec; mannequin: MannequinSettings; body: MannequinMesh | null; garment: DrapedGarment | null };
  /** Live cloth to draw instead of the finished garment, while it is simulated. */
  live: LiveClothLink | null;
  look: MannequinLook;
  dye: FabricDye;
  material: FabricId;
  view: CameraView;
  viewRequest: number;
  isExploded: boolean;
  isTightnessShown: boolean;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
};

export default function GarmentViewer(props: GarmentViewerProps) {
  const { scene, live, dye, material, view, viewRequest } = props;
  const { garment } = scene;
  const { spec, body } = live?.request ?? scene;
  const { display, kind, gender } = live?.request.wearer.mannequin ?? scene.mannequin;
  const frame = useMemo(() => garmentFrame(spec, kind), [spec, kind]);
  // Drawn while the server drapes the first garment, not after it.
  const cloth = useFabricTextures(FABRIC_PRESETS[material].weave, dye);
  // Bands are knitted plain, in the cloth's colour.
  const rib = useFabricTextures("rib", { ...dye, print: "plain" });
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const centerY = (frame.topY + frame.bottomY) / 2;
  const isDetail = view === "detail" && !props.isExploded;

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: cameraPosition("front", centerY), fov: VIEWER.fov, near: 0.008, far: 20 }}
      gl={{ antialias: true, preserveDrawingBuffer: false, toneMapping: NeutralToneMapping }}
    >
      <StudioLights />
      {/* Pieces laid flat and the tightness map must show their own colours only. */}
      {!props.isExploded && !props.isTightnessShown && <DepthShading />}

      {body && display !== "none" && <MannequinModel key={live ? "live" : "still"} mesh={body} live={live} gender={gender} look={props.look} />}
      {live && cloth && rib && <LiveGarment link={live} cloth={cloth} rib={rib} isTightnessShown={props.isTightnessShown} />}
      {!live && garment && cloth && rib && (
        <GarmentModel
          garment={garment}
          cloth={cloth}
          rib={rib}
          isInspecting={isDetail}
          isTightnessShown={props.isTightnessShown}
          isExploded={props.isExploded}
          selectedPiece={props.selectedPiece}
          onPick={props.onPick}
        />
      )}
      <StudioFloor />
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
      <CameraRig view={view} request={viewRequest} frame={frame} garment={garment} isExploded={props.isExploded} controls={controls} />
    </Canvas>
  );
}
