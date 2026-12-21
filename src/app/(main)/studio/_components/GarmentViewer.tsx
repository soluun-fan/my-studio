"use client";

import type { ClothPieceId } from "@/types/freePiece"; import type { PieceFlags } from "@/types/pieceFlags";
import type { FabricDye, FabricId, FabricLooks } from "@/types/fabric";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { type ComponentRef, useMemo, useRef, useState } from "react";
import { NeutralToneMapping } from "three";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { VIEWER } from "@/lib/constants";
import type { DrapedGarment, DrapeRequest, PieceFabrics } from "@/types/drape";
import type { CameraView, FitMap, FitReading, MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin"; import type { GarmentSpec } from "@/types/pattern"; import type { TapeMeasure } from "@/types/tape";
import { cameraPosition } from "../_features/cameraPosition";
import { handlesFirst } from "../_features/handlesFirst";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { GarmentDisplayContext } from "../_features/GarmentDisplayContext";
import { useFabricTextures } from "../_features/useFabricTextures";
import { useUploadedTextures } from "../_features/useUploadedTextures";
import { useGarmentDisplay } from "../_features/useGarmentDisplay";
import { usePieceTextures } from "../_features/usePieceTextures";
import { useViewerFrame } from "../_features/useViewerFrame";
import CameraRig from "./CameraRig";
import DepthShading from "./DepthShading";
import PictureFrame from "./PictureFrame"; import StillFrame from "./StillFrame"; import type { StillSettings } from "@/types/renderStill";
import Turntable from "./Turntable";
import GarmentModel from "./GarmentModel";
import JointHandles from "./JointHandles";
import UnderGarmentModel from "./UnderGarmentModel";
import LiveGarment from "./LiveGarment";
import MannequinModel from "./MannequinModel";
import { outfitColour } from "../_features/outfitColour";
import { sceneWearer } from "../_features/sceneWearer";
import { underLook } from "../_features/underLook";
import PenLayer3D from "./PenLayer3D";
import type { Pen3D } from "../_features/usePen3D";
import StudioFloor from "./StudioFloor"; import ShapeLayer3D from "./ShapeLayer3D"; import { useShape } from "../_features/useShape"; import { useShownFlags } from "../_features/useShownFlags";
import StudioLights from "./StudioLights";
import TapeTool from "./TapeTool"; import ArrangementPoints from "./ArrangementPoints"; import type { ArrangeTool } from "@/types/arrangement";

type GarmentViewerProps = {
  /** The garment to draw and the mannequin it was draped on; null until the first ones are ready. */
  scene: { spec: GarmentSpec; mannequin: MannequinSettings; body: MannequinMesh | null; garment: DrapedGarment | null; under?: DrapeRequest["under"]; outfit?: DrapeRequest["outfit"] };
  /** Live cloth to draw instead of the finished garment, while it is simulated. */
  live: LiveClothLink | null;
  /** Live cloth let go of stays pinned there. */
  isPinning: boolean;
  /** While posing, the arms' joints show through the cloth and are dragged to pose them. */
  posing: { armPose: MannequinSettings["armPose"]; onPose: (armPose: NonNullable<MannequinSettings["armPose"]>) => void } | null;
  /** Pieces cut from another fabric than `material`, and those fabrics' own colours (#rrggbb). */
  pieceFabrics?: PieceFabrics; pieceColours: Partial<Record<FabricId, string>>;
  /** Each fabric's look set by hand in the Property Editor (render only). */
  fabricLooks: FabricLooks;
  look: MannequinLook;
  dye: FabricDye;
  material: FabricId;
  view: CameraView; viewRequest: number; isExploded: boolean;
  /** The fit map shown, if any. Live cloth shows its stretch on any map. */
  fitMap: FitMap | null;
  onRead: (reading: FitReading) => void;
  selectedPieces: ClothPieceId[]; /** The grips and previews of shaping by hand are up (not while posing, measuring, or the pieces lie apart). */ isShaping?: boolean;
  onPick: (piece: ClothPieceId, isAdding: boolean) => void; /** The seam picked, drawn as threads in 3D (C3). */ seamPick?: { picked: string | null; onPick: (seam: string | null) => void };
  /** Asks for a picture each time it goes up; the picture goes to `onPicture`. */
  pictureAsk: number; /** A high-quality still (I1) being rendered, if any; it goes to `onTaken`. */ still?: { asked: StillSettings | null; onTaken: (still: Blob | null) => void };
  onPicture: (picture: Blob | null) => void;
  /** While on, the camera goes once round the garment and films it; the film goes to `onFilmed`. */
  isFilming: boolean;
  onFilmed: (video: Blob | null, type: string) => void;
  /** The 3D pen, while it is on; pieces hidden in the Object Browser. */ pen: Pen3D | null; pieceFlags?: PieceFlags;
  /** The tape measure (D10): while on, clicks place tapes (the panel stops them picking pieces). */ tape: TapeMeasure; /** Arrangement points (C6) while shown. */ arrange: ArrangeTool;
};

/** Where the floor goes: to the feet, though never above 0 for a body that only lifts them (a stride). */
const lowestY = (position: number[], canSink: boolean) => { let low = Infinity; for (let i = 1; i < position.length; i += 3) low = Math.min(low, position[i]); return canSink ? low : Math.max(0, low); };

export default function GarmentViewer(props: GarmentViewerProps) {
  const { scene, live, dye, material, view, viewRequest } = props;
  const { garment } = scene;
  const { spec, body } = live?.request ?? scene;
  // With garments underneath, all are on the mannequin they need (trousers need legs), and framed together.
  const worn = sceneWearer(scene);
  const { display, kind, gender, pose, height, armPose } = live?.request.wearer.mannequin ?? worn.mannequin;
  // Arms posed by hand may reach past the garment: the camera takes them in.
  const frame = useViewerFrame(spec, live ? undefined : worn.below, kind, armPose && body ? body.arms : null);
  // Drawn while the server drapes the first garment, not after it; a picture uploaded for the fabric (F2) over its own maps.
  const cloth = useUploadedTextures(useFabricTextures(FABRIC_PRESETS[material].weave, dye, material), props.fabricLooks?.[material]?.upload);
  // Bands are knitted plain, in the cloth's colour.
  const rib = useFabricTextures("rib", { ...dye, print: "plain" });
  const pieceTextures = usePieceTextures(props.pieceFabrics, dye, props.pieceColours);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const centerY = (frame.topY + frame.bottomY) / 2;
  // A body mid-stride keeps its hips where they were, so its feet are lifted, and a body of its own height stands where its feet
  // reach: the floor goes to them.
  const floorY = useMemo(() => ((pose === "walking" || height) && kind === "body" && body ? lowestY(body.position, !!height) : 0), [pose, height, kind, body]);
  const isDetail = view === "detail" && !props.isExploded;
  const [answered, setAnswered] = useState(0);
  const shown = useGarmentDisplay(), shape = useShape(), pieceFlags = useShownFlags(props.pieceFlags, spec, Boolean(props.isShaping));

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: cameraPosition("front", centerY), fov: VIEWER.fov, near: 0.008, far: 20 }}
      gl={{ antialias: true, preserveDrawingBuffer: false, toneMapping: NeutralToneMapping }}
      events={handlesFirst} onPointerMissed={() => shape?.select(null)}
    >
      <GarmentDisplayContext value={shown}>
        <StudioLights />
        {props.isFilming && <Turntable controls={controls} onDone={props.onFilmed} />}
        {props.pictureAsk > answered && <PictureFrame isDrawn={!props.isExploded && !props.fitMap} onTaken={(picture) => { setAnswered(props.pictureAsk); props.onPicture(picture); }} />}{props.still?.asked && <StillFrame settings={props.still.asked} isShaded={!props.isExploded && !props.fitMap} onTaken={props.still.onTaken} />}
        {/* Pieces laid flat and the tightness map must show their own colours only. */}
        {!props.isExploded && !props.fitMap && <DepthShading />}

      {body && display !== "none" && shown.avatar && <MannequinModel key={live ? "live" : "still"} mesh={body} live={live} gender={gender} look={props.look} floorY={floorY} />}
      {props.pen && body && <PenLayer3D body={body} pen={props.pen} />}
      {props.posing && body && <JointHandles arms={body.arms} armPose={props.posing.armPose} onPose={props.posing.onPose} />}
      {live && cloth && rib && <LiveGarment link={live} cloth={cloth} rib={rib} pieceTextures={pieceTextures} onTap={props.isShaping ? props.onPick : undefined} looks={props.fabricLooks} isTightnessShown={props.fitMap !== null} isPinning={props.isPinning} flags={pieceFlags} />}
      {!live && garment && cloth && rib && (
        <GarmentModel hasTopstitch garment={garment} cloth={cloth} rib={rib} pieceTextures={pieceTextures} looks={props.fabricLooks} isInspecting={isDetail}
          fitMap={props.fitMap} onRead={props.onRead} isExploded={props.isExploded} selectedPieces={props.selectedPieces} flags={pieceFlags} onPick={props.onPick} seamPick={props.seamPick} />
      )}
      {props.isShaping && body && <ShapeLayer3D spec={scene.spec} garment={garment} live={live} waistY={body.landmarks.waistY} />}
      <TapeTool tape={props.tape} />
      {props.arrange.isOn && body && <ArrangementPoints arrange={props.arrange} body={body} />}
      {!live && garment?.under && scene.under && !props.isExploded && <UnderGarmentModel parts={garment.under} {...underLook(scene.under.spec)} isInspecting={isDetail} />}
      {!props.isExploded && garment?.outfit?.map((parts, k) => scene.outfit?.[k] && <UnderGarmentModel key={k} parts={parts} fabric={scene.outfit[k].fabric} hex={outfitColour(scene.outfit[k].spec)} isInspecting={isDetail} />)}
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
      </GarmentDisplayContext>
    </Canvas>
  );
}
