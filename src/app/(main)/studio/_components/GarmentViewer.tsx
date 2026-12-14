"use client";

import type { FabricDye, FabricId } from "@/types/fabric";

import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type { ComponentRef } from "react";
import { NeutralToneMapping } from "three";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { VIEWER } from "@/lib/constants";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { DeelStyle } from "@/types/deelPattern";
import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import type { CameraView, FitMap, FitReading, MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { GarmentSpec, PieceId } from "@/types/pattern";
import { cameraPosition } from "../_features/cameraPosition";
import { garmentFrame } from "../_features/garmentFrame";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useFabricTextures } from "../_features/useFabricTextures";
import CameraRig from "./CameraRig";
import DeelPreviewModel from "./DeelPreviewModel";
import DeelSash from "./DeelSash";
import DepthShading from "./DepthShading";
import PictureFrame from "./PictureFrame";
import Turntable from "./Turntable";
import GarmentModel from "./GarmentModel";
import UnderGarmentModel from "./UnderGarmentModel";
import LiveGarment from "./LiveGarment";
import MannequinModel from "./MannequinModel";
import StudioFloor from "./StudioFloor";
import StudioLights from "./StudioLights";

type GarmentViewerProps = {
  /** The garment to draw and the mannequin it was draped on; null until the first ones are ready. */
  scene: { spec: GarmentSpec; mannequin: MannequinSettings; body: MannequinMesh | null; garment: DrapedGarment | null; under?: DrapeRequest["under"] };
  /** Live cloth to draw instead of the finished garment, while it is simulated. */
  live: LiveClothLink | null;
  look: MannequinLook;
  dye: FabricDye;
  material: FabricId;
  view: CameraView;
  viewRequest: number;
  isExploded: boolean;
  /** The fit map shown, if any. Live cloth shows its stretch on any map. */
  fitMap: FitMap | null;
  onRead: (reading: FitReading) => void;
  selectedPiece: PieceId | null;
  onPick: (piece: PieceId) => void;
  /** Asks for a picture each time it goes up; the picture goes to `onPicture`. */
  pictureAsk: number;
  onPicture: (picture: Blob | null) => void;
  /** While on, the camera goes once round the garment and films it; the film goes to `onFilmed`. */
  isFilming: boolean;
  onFilmed: (video: Blob | null, type: string) => void;
  /** A picture asked for the photo try-on (one per key), taken of the finished drape and sent to `onTaken`. */
  shot?: { key: number; onTaken: (picture: Blob | null) => void } | null;
  /** A deel's look read from a photo: trim colour on the collar, a sash, band cuffs. */
  deelStyle?: DeelStyle | null;
};

const lowestY = (position: number[]) => { let low = Infinity; for (let i = 1; i < position.length; i += 3) low = Math.min(low, position[i]); return Math.max(0, low); };

export default function GarmentViewer(props: GarmentViewerProps) {
  const { scene, live, dye, material, view, viewRequest } = props;
  const { garment } = scene;
  const { spec, body } = live?.request ?? scene;
  // With a garment underneath, both are on the mannequin that one needs (trousers need legs), and framed together.
  const { display, kind, gender, pose, height } = live?.request.wearer.mannequin ?? (scene.under ? wearerOf(scene.under.spec, scene.mannequin).mannequin : scene.mannequin);
  const below = live ? undefined : scene.under?.spec;
  const frame = useMemo(() => {
    const own = garmentFrame(spec, kind);
    if (!below) return own;
    const under = garmentFrame(below, kind);
    return { ...own, bottomY: Math.min(own.bottomY, under.bottomY), width: Math.max(own.width, under.width) };
  }, [spec, below, kind]);
  // Drawn while the server drapes the first garment, not after it.
  const cloth = useFabricTextures(FABRIC_PRESETS[material].weave, dye);
  // Bands are knitted plain, in the cloth's colour; a deel's collar takes the photo's trim colour.
  const rib = useFabricTextures("rib", { ...dye, hex: props.deelStyle?.trimHex ?? dye.hex, print: "plain" });
  const style = props.deelStyle ?? null;
  // The sash goes round the draped trunk only, never the sleeves or the collar.
  const trunkCloth = useMemo(() => (garment && style?.sash ? garment.parts.filter(({ pieceId }) => !/Sleeve|Collar/.test(pieceId)).map(({ position }) => position) : null), [garment, style]);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const centerY = (frame.topY + frame.bottomY) / 2;
  // A body mid-stride keeps its hips where they were, so its feet are lifted, and a body of its own height stands where its feet
  // reach: the floor goes to them.
  const floorY = useMemo(() => ((pose === "walking" || height) && kind === "body" && body ? lowestY(body.position) : 0), [pose, height, kind, body]);
  const isDetail = view === "detail" && !props.isExploded;
  const [answered, setAnswered] = useState(0);
  const [shotTaken, setShotTaken] = useState<number | null>(null);
  const { shot } = props;

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: cameraPosition("front", centerY), fov: VIEWER.fov, near: 0.008, far: 20 }}
      gl={{ antialias: true, preserveDrawingBuffer: false, toneMapping: NeutralToneMapping }}
    >
      <StudioLights />
      {props.isFilming && <Turntable controls={controls} onDone={props.onFilmed} />}
      {props.pictureAsk > answered && <PictureFrame isDrawn={!props.isExploded && !props.fitMap} onTaken={(picture) => { setAnswered(props.pictureAsk); props.onPicture(picture); }} />}
      {shot && shot.key !== shotTaken && <PictureFrame isDrawn={!props.isExploded && !props.fitMap} onTaken={(picture) => { setShotTaken(shot.key); shot.onTaken(picture); }} />}
      {/* Pieces laid flat and the tightness map must show their own colours only. */}
      {!props.isExploded && !props.fitMap && <DepthShading />}

      {body && display !== "none" && <MannequinModel key={live ? "live" : "still"} mesh={body} live={live} gender={gender} look={props.look} />}
      {live && cloth && rib && <LiveGarment link={live} cloth={cloth} rib={rib} isTightnessShown={props.fitMap !== null} />}
      {!live && garment && cloth && rib && (
        <GarmentModel
          garment={garment}
          cloth={cloth}
          rib={rib}
          isInspecting={isDetail}
          fitMap={props.fitMap}
          onRead={props.onRead}
          isExploded={props.isExploded}
          selectedPiece={props.selectedPiece}
          onPick={props.onPick}
        />
      )}
      {!live && !garment && spec.deel && body && <DeelPreviewModel deel={spec.deel} body={body} colour={dye.hex} style={style} />}
      {!live && !props.isExploded && trunkCloth && body && <DeelSash clouds={trunkCloth} waistY={body.landmarks.waistY} colour={style?.trimHex ?? null} />}
      {!live && garment?.under && scene.under && !props.isExploded && <UnderGarmentModel parts={garment.under} spec={scene.under.spec} isInspecting={isDetail} />}
      <group position-y={floorY}>
        <StudioFloor />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={2.4} blur={2.6} far={1.8} />
      </group>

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
