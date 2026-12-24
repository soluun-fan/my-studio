"use client";

import type { ClothPieceId } from "@/types/freePiece"; import type { PieceFlags } from "@/types/pieceFlags";
import type { FabricDye, FabricId, FabricLooks } from "@/types/fabric";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { type ComponentRef, Suspense, useContext, useMemo, useRef } from "react";
import { NeutralToneMapping } from "three";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { VIEWER } from "@/lib/constants";
import type { DrapedGarment, DrapeRequest, PieceFabrics } from "@/types/drape";
import type { CameraView, FitMap, FitReading, MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin"; import type { GarmentSpec } from "@/types/pattern"; import type { TapeMeasure } from "@/types/tape";
import { cameraPosition } from "../_features/cameraPosition";
import { handlesFirst } from "../_features/handlesFirst";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useFabricTextures } from "../_features/useFabricTextures"; import { ClothLookContext } from "../_features/ClothLookContext";
import { usePieceTextures } from "../_features/usePieceTextures"; import { partDyesOf } from "@/lib/colourParts/partDyesOf";
import { useViewerFrame } from "../_features/useViewerFrame";
import CameraRig from "./CameraRig";
import DepthShading from "./DepthShading";
import GarmentModel from "./GarmentModel";
import UnderGarmentModel from "./UnderGarmentModel";
import LiveGarment from "./LiveGarment";
import MannequinModel from "./MannequinModel";
import { outfitColour } from "../_features/outfitColour";
import { sceneWearer } from "../_features/sceneWearer";
import { underLook } from "../_features/underLook";
import ClayGarment from "./ClayGarment"; import StudioFloor from "./StudioFloor"; import ShapeLayer3D from "./ShapeLayer3D"; import { useShape } from "../_features/useShape"; import { useShownFlags } from "../_features/useShownFlags";
import StudioLights from "./StudioLights"; import VestTrims from "./VestTrims"; import LiveVestTrims from "./LiveVestTrims"; import LiveStageLines from "./LiveStageLines"; import { garmentKind } from "@/lib/pattern/garmentKind";
import SewingCamera from "./SewingCamera"; import ButtonSparkles from "./ButtonSparkles"; import { usePrefersReducedMotion } from "../_features/usePrefersReducedMotion";
import TapeTool from "./TapeTool"; import ArrangementPoints from "./ArrangementPoints"; import type { ArrangeTool } from "@/types/arrangement";

type GarmentViewerProps = {
  /** The garment to draw and the mannequin it was draped on; null until the first ones are ready. */
  scene: { spec: GarmentSpec; mannequin: MannequinSettings; body: MannequinMesh | null; garment: DrapedGarment | null; under?: DrapeRequest["under"]; outfit?: DrapeRequest["outfit"] };
  /** Live cloth to draw instead of the finished garment, while it is simulated. */
  live: LiveClothLink | null;
  /** Pieces cut from another fabric than `material`, and those fabrics' own colours (#rrggbb). */
  pieceFabrics?: PieceFabrics; pieceColours: Partial<Record<FabricId, string>>;
  /** Each fabric's look set by hand in the Property Editor (render only). */
  fabricLooks: FabricLooks;
  dye: FabricDye;
  material: FabricId;
  view: CameraView; viewRequest: number; /** The camera stays where it is when the garment changes size (Size, Try sewing). */ isFrameHeld?: boolean;
  /** The fit map shown, if any. Live cloth shows its stretch on any map. */
  fitMap: FitMap | null;
  onRead: (reading: FitReading) => void;
  selectedPieces: ClothPieceId[]; /** The grips and previews of shaping by hand are up (not while measuring or simulating by hand). */ isShaping?: boolean;
  onPick: (piece: ClothPieceId, isAdding: boolean) => void; /** The seam picked, drawn as threads in 3D (C3). */ seamPick?: { picked: string | null; onPick: (seam: string | null) => void };
  /** Pieces hidden in the Object Browser. */ pieceFlags?: PieceFlags;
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
  const { display, kind, pose, height, armPose } = live?.request.wearer.mannequin ?? worn.mannequin;
  // Arms posed by hand may reach past the garment: the camera takes them in.
  const frame = useViewerFrame(spec, live ? undefined : worn.below, kind, armPose && body ? body.arms : null);
  // Drawn while the server drapes the first garment, not after it; a picture uploaded for the fabric (F2) over its own maps.
  const cloth = useFabricTextures(FABRIC_PRESETS[material].weave, dye, material);
  // Bands are knitted plain, in the cloth's colour.
  const rib = useFabricTextures("rib", { ...dye, print: "plain" });
  // A part not cut as a piece of its own (a deel's back, fronts and sleeves) shows the colour of the piece it is cut from.
  const plannedDyes = useContext(ClothLookContext)?.spec.prints?.pieces, partDyes = useMemo(() => partDyesOf(plannedDyes), [plannedDyes]);
  const pieceTextures = usePieceTextures(props.pieceFabrics, { material, dye }, props.pieceColours, partDyes);
  const shape = useShape(), pieceFlags = useShownFlags(props.pieceFlags, spec, Boolean(props.isShaping));
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null), isStill = usePrefersReducedMotion();
  const centerY = (frame.topY + frame.bottomY) / 2;
  // A body mid-stride keeps its hips where they were, so its feet are lifted, and a body of its own height stands where its feet
  // reach: the floor goes to them.
  const floorY = useMemo(() => ((pose === "walking" || height) && kind === "body" && body ? lowestY(body.position, !!height) : 0), [pose, height, kind, body]);

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: cameraPosition("front", centerY), fov: VIEWER.fov, near: 0.008, far: 20 }}
      gl={{ antialias: true, preserveDrawingBuffer: false, toneMapping: NeutralToneMapping }}
      events={handlesFirst} onPointerMissed={() => shape?.select(null)}
    >
        <StudioLights />
        {/* The tightness map must show its own colours only. */}
        {!props.fitMap && <DepthShading />}

      {body && display !== "none" && <MannequinModel key={live ? `live-${live.id}` : "still"} mesh={body} live={live} />}
      {live && cloth && rib && <LiveGarment link={live} cloth={cloth} rib={rib} pieceTextures={pieceTextures} onTap={props.isShaping ? props.onPick : undefined} looks={props.fabricLooks} isTightnessShown={props.fitMap !== null} flags={pieceFlags} />}
      {!live && garment && cloth && rib && (
        <ClayGarment body={body} isOn={Boolean(props.isShaping) && !props.fitMap}>
          <GarmentModel garment={garment} cloth={cloth} rib={rib} pieceTextures={pieceTextures} looks={props.fabricLooks}
            fitMap={props.fitMap} onRead={props.onRead} selectedPieces={props.selectedPieces} flags={pieceFlags} onPick={props.onPick} seamPick={props.seamPick} />
        </ClayGarment>
      )}
      {!live && garment && garmentKind(scene.spec) === "vest" && <Suspense fallback={null}><VestTrims parts={garment.parts} spec={scene.spec} /></Suspense>}
      {live && garmentKind(spec) === "vest" && <Suspense fallback={null}><LiveVestTrims link={live} spec={spec} /></Suspense>}
      {live && <LiveStageLines link={live} />}
      {props.isShaping && body && <ShapeLayer3D spec={scene.spec} garment={garment} live={live} waistY={body.landmarks.waistY} />}
      <TapeTool tape={props.tape} />
      {props.arrange.isOn && body && <ArrangementPoints arrange={props.arrange} body={body} />}
      {!live && garment?.under && scene.under && <UnderGarmentModel parts={garment.under} {...underLook(scene.under.spec)} />}
      {garment?.outfit?.map((parts, k) => scene.outfit?.[k] && <UnderGarmentModel key={k} parts={parts} fabric={scene.outfit[k].fabric} hex={outfitColour(scene.outfit[k])} />)}
      <group position-y={floorY}>
        <StudioFloor />
        <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={2.4} blur={2.6} far={1.8} />
      </group>

      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, centerY, 0]}
        enablePan={false}
        minDistance={0.45}
        maxDistance={5.5}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 + 0.05}
      />
      <CameraRig view={view} request={viewRequest} frame={frame} controls={controls} isHeld={props.isFrameHeld} />
      {live && <SewingCamera link={live} controls={controls} isStill={isStill} />}
      {live && !isStill && <ButtonSparkles link={live} />}
    </Canvas>
  );
}
