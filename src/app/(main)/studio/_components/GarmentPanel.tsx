import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId } from "@/types/freePiece";
import type { FabricDye, FabricId, FabricLooks, FabricTuning } from "@/types/fabric";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { UNDER_GARMENTS } from "@/lib/garment/underGarments";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { PieceFabrics, UnderKind } from "@/types/drape";
import type { OutfitGarment } from "@/types/outfit";
import type { PieceContacts } from "@/types/layers";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { FitMap, FitReading, MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { useCameraView } from "../_features/useCameraView";
import { useDrapedGarment } from "../_features/useDrapedGarment";
import { useLiveCloth } from "../_features/useLiveCloth";
import { useGarmentCommands } from "../_features/useGarmentCommands";
import { garmentSavers } from "../_features/garmentSavers";
import { useTapeMeasure } from "../_features/useTapeMeasure";
import { useViewCapture } from "../_features/useViewCapture";
import { usePen3D } from "../_features/usePen3D";
import type { PenTarget } from "../_features/usePen3D";
import { garmentFileName } from "../_features/garmentFileName";
import { downloadFile } from "@/lib/projects/downloadFile";
import GarmentDownloads from "./GarmentDownloads";
import EaseWindow from "./EaseWindow";
import FittingStatus from "./FittingStatus";
import Garment3DToolbar from "./Garment3DToolbar";
import FitMapPicker from "./FitMapPicker";
import ViewerLoading from "./ViewerLoading";
import ViewerToolStrip from "./ViewerToolStrip";
import UnderGarmentPicker from "./UnderGarmentPicker";
import PenPanel from "./PenPanel";

// three.js is large and browser-only: load it on the client, after the page is interactive.
const GarmentViewer = dynamic(() => import("./GarmentViewer"), { ssr: false, loading: ViewerLoading });
type GarmentPanelProps = {
  spec: GarmentSpec;
  dye: FabricDye;
  material: FabricId;
  /** The fabric's own physical properties (Property Editor), pieces cut from other fabrics, each piece's layer and collision thickness. */
  tuning?: FabricTuning; pieceFabrics?: PieceFabrics; pieceContacts?: PieceContacts;
  pieceColours?: Partial<Record<FabricId, string>>;
  /** Each fabric's look set by hand (render only). */ fabricLooks?: FabricLooks;
  mannequin: MannequinSettings;
  /** Changes the avatar: the arms posed by dragging their joints. */
  onMannequin?: (change: Partial<MannequinSettings>) => void;
  look?: MannequinLook;
  construction?: "ruffle";
  selection: { selectedPiece: ClothPieceId | null; selectedPieces: ClothPieceId[]; isExploded: boolean; clickGarmentPiece: (piece: ClothPieceId, isAdding: boolean) => void; toggleExploded: () => void };
  /** Where the 3D pen's flattened pieces are added (the 2D pattern's free pieces). */
  penTarget?: PenTarget;
  /** Garments worn under this one (D12), innermost first; while there are any, the old "Underneath" pick is off. */ outfit?: OutfitGarment[]; pieceFlags?: import("@/types/pieceFlags").PieceFlags;
};

/** Without other fabrics nothing has a colour of its own; without changes every fabric looks as its preset. */
const NONE = {};
export default function GarmentPanel({ spec, dye, material, mannequin, look = "sculpted", selection, construction, tuning, pieceFabrics, pieceContacts, pieceColours = NONE, fabricLooks = NONE, onMannequin, penTarget, outfit, pieceFlags }: GarmentPanelProps) {
  const t = useDictionary();
  const camera = useCameraView();
  const [underKind, setUnderKind] = useState<UnderKind | null>(null);
  const isTop = garmentKind(spec) === "tee" && !construction && !outfit?.length;
  const under = useMemo(() => (isTop && underKind ? { spec: applyGarmentKind(spec, underKind), fabric: UNDER_GARMENTS[underKind].fabric } : undefined), [isTop, underKind, spec]);
  const { scene, isFitting, hasFailed, retry } = useDrapedGarment(spec, material, mannequin, construction, under, tuning, pieceFabrics, pieceContacts, outfit);
  // Live cloth shows every change at once; garments underneath are not simulated live, so a layered look waits for the server, and
  // Simulate over an outfit sews this garment over the outfit's finished cloth once the server has it.
  const worn = useMemo(() => (outfit?.length && scene.outfit === outfit && scene.garment?.outfit ? { outfit, parts: scene.garment.outfit } : undefined), [outfit, scene]);
  const live = useLiveCloth(spec, material, mannequin, construction, { isFitting, isAllowed: !under && !outfit?.length }, tuning, pieceFabrics, pieceContacts, worn);
  const [fitMap, setFitMap] = useState<FitMap | null>(null);
  const pen = usePen3D(live.isOn ? null : scene.body, penTarget, (n) => fillTemplate(t.pen.pieceName, { n: String(n) }));
  const [wantsPins, setIsPinning] = useState(false);
  const isPinning = wantsPins && live.isManual;
  const [wantsPose, setWantsPose] = useState(false);
  const canPose = Boolean(onMannequin) && (mannequin.kind === "body" || mannequin.display === "full") && !selection.isExploded;
  const isPosing = wantsPose && canPose;
  // A reading belongs to the garment it was taken on.
  const [read, setRead] = useState<{ on: unknown; reading: FitReading } | null>(null);
  const reading = fitMap && read?.on === scene.garment ? read.reading : null;
  const isDetail = camera.view === "detail" && !selection.isExploded;
  const name = t.studio.customize.kinds[garmentKind(spec)];
  const capture = useViewCapture();
  const toggleDetail = () => {
    if (selection.isExploded) selection.toggleExploded();
    camera.showView(isDetail ? "front" : "detail");
  };
  const simulate = () => { if (outfit?.length && !worn) return; // over an outfit, once its finished cloth is there to sew over
    if (selection.isExploded) selection.toggleExploded(); if (isDetail) camera.showView("front"); live.start(); };
  const garment = !live.isOn ? scene.garment : null, savers = garment && garmentSavers(garment, dye, { pieceFabrics, pieceColours }, name, capture.fail);
  const tape = useTapeMeasure(scene.garment, scene.body, !live.isOn && !selection.isExploded);
  useGarmentCommands({
    live: { isOn: live.isOn, isManual: live.isManual, start: simulate, stop: live.stop, unpin: () => live.link?.unpin() }, pins: { isPinning, setIsPinning },
    pose: { isOn: isPosing, canPose, toggle: () => setWantsPose(!wantsPose) }, camera: { view: camera.view, showView: camera.showView, isDetail, toggleDetail },
    explode: { isOn: selection.isExploded, toggle: selection.toggleExploded },
    outputs: savers && { picture: capture.ask, turntable: capture.film, isFilming: capture.isFilming, ...savers },
  });
  const settledText = isPosing ? t.toolbar.poseHint : isPinning ? t.studio.viewer.pinHint : live.isManual ? t.studio.viewer.liveHint : t.studio.viewer.liveRefining;
  const liveText = live.phase === null ? t.studio.viewer.liveStarting : live.phase === "sewing" ? t.studio.viewer.liveSewing : settledText;
  const stillText = isDetail ? `${t.studio.material.names[material]} · ${t.studio.viewer.detailHint}` : tape.isOn ? t.toolbar.tapeHint : isPosing ? t.toolbar.poseHint : t.studio.viewer.hint;

  return (
    <section aria-label={t.studio.viewer.stageLabel} aria-busy={isFitting} className="studio-stage flex min-h-[60vh] min-w-0 flex-1 flex-col lg:min-h-0">
      <Garment3DToolbar isLive={live.isOn} isRunning={live.isManual} isPinning={isPinning} onSimulate={simulate} onStop={live.stop} onPinning={setIsPinning} onUnpin={() => live.link?.unpin()}
        posing={{ isOn: isPosing, canPose, onToggle: () => setWantsPose(!wantsPose) }} pen={{ isOn: pen.isOn, canPen: Boolean(pen.surface), onToggle: pen.toggle }} tape={tape} />
      <div className="relative min-h-0 flex-1">
      <div className="absolute inset-0">
        <GarmentViewer pen={pen.isOn ? pen : null} pieceFlags={pieceFlags}
          scene={scene}
          live={live.link}
          tape={tape}
          isPinning={isPinning}
          posing={isPosing && onMannequin ? { armPose: mannequin.armPose, onPose: (armPose) => onMannequin({ armPose }) } : null}
          pieceFabrics={pieceFabrics} pieceColours={pieceColours}
          fabricLooks={fabricLooks}
          look={look} material={material} dye={dye}
          view={camera.view}
          viewRequest={camera.request}
          isExploded={selection.isExploded}
          fitMap={fitMap}
          onRead={(taken) => setRead({ on: scene.garment, reading: taken })}
          selectedPieces={selection.selectedPieces}
          onPick={tape.isOn ? () => undefined : selection.clickGarmentPiece}
          pictureAsk={capture.count}
          onPicture={(taken) => (taken ? downloadFile(taken, garmentFileName(name, "png"), "image/png") : capture.fail())}
          isFilming={capture.isFilming}
          onFilmed={(video, type) => {
            capture.filmed(video !== null);
            if (video) downloadFile(video, garmentFileName(name, type.startsWith("video/mp4") ? "mp4" : "webm"), type);
          }}
        />
      </div>
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-col items-center gap-2">
        <p className="rounded-md border border-line bg-surface/85 px-3 py-1.5 text-center text-[13px] text-ink-2 backdrop-blur">
          {live.isOn ? liveText : stillText}
        </p>
        {!isDetail && selection.selectedPiece && <p className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">
          {t.studio.viewer.selected} {pieceLabel({ id: selection.selectedPiece, name: spec.freePieces?.find(({ id }) => id === selection.selectedPiece)?.name }, t.pattern.pieces)}</p>}
        {live.hasFailed && <p role="alert" className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] text-bad">{t.studio.viewer.liveFailed}</p>}
        {!live.isOn && <FittingStatus isFitting={isFitting} hasFailed={hasFailed} onRetry={retry} />}
      </div>
      <ViewerToolStrip view={camera.view} onView={camera.showView} isLive={live.isOn} isDetail={isDetail} onToggleDetail={toggleDetail} isExploded={selection.isExploded} onToggleExploded={selection.toggleExploded} />
      {isTop && !live.isManual && <UnderGarmentPicker value={underKind} onChange={setUnderKind} />}
      {pen.isOn && <PenPanel pen={pen} />}
      <FitMapPicker map={fitMap} reading={reading} isLive={live.isOn} onChange={setFitMap} />
      <EaseWindow spec={spec} mannequin={mannequin} garment={garment} body={scene.body} />{!live.isOn && scene.garment && <GarmentDownloads garment={scene.garment} dye={dye} name={name} hasFailed={capture.hasFailed} isFilming={capture.isFilming} isLow={isTop} onPicture={capture.ask} onFilm={capture.film} onObj={() => savers?.obj()} />}
      </div>
    </section>
  );
}
