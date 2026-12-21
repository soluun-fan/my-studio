import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId } from "@/types/freePiece";
import type { FabricDye, FabricId, FabricLooks, FabricTuning } from "@/types/fabric";
import dynamic from "next/dynamic";
import { type Dispatch, type SetStateAction, useMemo, useState } from "react";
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
import { useStudioDrape } from "../_features/useStudioDrape";
import { useGarmentCommands } from "../_features/useGarmentCommands";
import { garmentSavers } from "../_features/garmentSavers";
import { useTapeMeasure } from "../_features/useTapeMeasure"; import { useArrangement } from "../_features/useArrangement";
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
import ViewerToolStrip from "./ViewerToolStrip"; import StillDialog from "./StillDialog"; import { useStillRender } from "../_features/useStillRender"; import PieceMovePanel from "./PieceMovePanel"; import { usePieceMover } from "../_features/usePieceMover";
import UnderGarmentPicker from "./UnderGarmentPicker";
import PenPanel from "./PenPanel";
import ViewerNotices from "./ViewerNotices";
import ShapeBar from "./ShapeBar"; import { usePickToShape } from "../_features/usePickToShape"; import { PieceGraphicsContext } from "../_features/PieceGraphicsContext"; import { useClothSpec } from "../_features/useClothSpec";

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
  selection: { selectedPiece: ClothPieceId | null; selectedPieces: ClothPieceId[]; isExploded: boolean; clickGarmentPiece: (piece: ClothPieceId, isAdding: boolean) => void; toggleExploded: () => void; pickedSeam?: string | null; pickSeam?: (seam: string | null) => void; showSeams?: boolean };
  /** Where the 3D pen's flattened pieces are added (the 2D pattern's free pieces). */
  penTarget?: PenTarget; /** Changes the garment: arrangement points (C6) put pieces on the body. */ onSpec?: Dispatch<SetStateAction<GarmentSpec>>;
  /** Garments worn under this one (D12), innermost first; while there are any, the old "Underneath" pick is off. */ outfit?: OutfitGarment[]; pieceFlags?: import("@/types/pieceFlags").PieceFlags;
};

/** Without other fabrics nothing has a colour of its own; without changes every fabric looks as its preset. */
const NONE = {}, NO_GRAPHICS: import("@/types/pieceGraphic").PieceGraphic[] = [];
export default function GarmentPanel({ spec: design, dye, material, mannequin, look = "sculpted", selection, construction, tuning, pieceFabrics, pieceContacts, pieceColours = NONE, fabricLooks = NONE, onMannequin, penTarget, outfit, pieceFlags, onSpec }: GarmentPanelProps) {
  const t = useDictionary(), spec = useClothSpec(design); // graphics (F4) are drawn, never draped
  const camera = useCameraView();
  const [underKind, setUnderKind] = useState<UnderKind | null>(null);
  const isTop = garmentKind(spec) === "tee" && !construction && !outfit?.length;
  const under = useMemo(() => (isTop && underKind ? { spec: applyGarmentKind(spec, underKind), fabric: UNDER_GARMENTS[underKind].fabric } : undefined), [isTop, underKind, spec]);
  const { scene, isFitting, hasFailed, isTooLong, retry, worn, live, saved, free } = useStudioDrape({ spec, fabric: material, mannequin, construction, under, tuning, pieceFabrics, pieceContacts, outfit });
  const picking = usePickToShape(selection.selectedPieces, selection.isExploded, selection.clickGarmentPiece);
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
  const capture = useViewCapture(), still = useStillRender(name, scene.garment !== null || live.isOn);
  const toggleDetail = () => {
    if (selection.isExploded) selection.toggleExploded();
    camera.showView(isDetail ? "front" : "detail");
  };
  const simulate = () => { if (outfit?.length && !worn) return; // over an outfit, once its finished cloth is there to sew over
    if (selection.isExploded) selection.toggleExploded(); if (isDetail) camera.showView("front"); live.start(); };
  const garment = !live.isOn ? scene.garment : null, savers = saved && garmentSavers(saved, dye, { pieceFabrics, pieceColours }, name, capture.fail);
  const tape = useTapeMeasure(scene.garment, scene.body, !live.isOn && !selection.isExploded);
  const parts = scene.garment?.parts ?? live.link?.parts ?? null, canPlace = !live.isManual && !selection.isExploded;
  const arrange = useArrangement(spec, onSpec, parts, selection.selectedPiece, canPlace), mover = usePieceMover(spec, onSpec, parts, selection.selectedPiece, canPlace);
  useGarmentCommands({
    live: { isOn: live.isOn, isManual: live.isManual, start: simulate, stop: live.stop, unpin: () => live.link?.unpin() }, pins: { isPinning, setIsPinning },
    pose: { isOn: isPosing, canPose, toggle: () => setWantsPose(!wantsPose) }, camera: { view: camera.view, showView: camera.showView, isDetail, toggleDetail },
    explode: { isOn: selection.isExploded, toggle: selection.toggleExploded },
    outputs: savers && { picture: capture.ask, turntable: capture.film, isFilming: capture.isFilming, ...savers },
  });
  const settledText = isPosing ? t.toolbar.poseHint : isPinning ? t.studio.viewer.pinHint : live.isManual ? t.studio.viewer.liveHint : free.isFinal ? t.studio.viewer.liveFree : t.studio.viewer.liveRefining;
  const liveText = live.phase === null ? t.studio.viewer.liveStarting : live.phase === "sewing" ? t.studio.viewer.liveSewing : settledText;
  const stillText = isDetail ? `${t.studio.material.names[material]} · ${t.studio.viewer.detailHint}` : tape.isOn ? t.toolbar.tapeHint : arrange.isOn ? t.arrangement.hint : isPosing ? t.toolbar.poseHint : undefined;

  return (
    <section aria-label={t.studio.viewer.stageLabel} aria-busy={isFitting} className="studio-stage flex min-h-[60vh] min-w-0 flex-1 flex-col max-md:min-h-0 lg:min-h-0">
      <Garment3DToolbar isLive={free.isFinal ? live.isManual : live.isOn} isRunning={live.isManual} isPinning={isPinning} onSimulate={simulate} onStop={live.stop} onPinning={setIsPinning} onUnpin={() => live.link?.unpin()} onFine={free.isFinal ? free.askFine : undefined}
        posing={{ isOn: isPosing, canPose, onToggle: () => setWantsPose(!wantsPose) }} pen={{ isOn: pen.isOn, canPen: Boolean(pen.surface), onToggle: pen.toggle }} tape={tape} />
      <div className="@container relative min-h-0 flex-1">
      <div className="absolute inset-0"><PieceGraphicsContext value={design.graphics ?? NO_GRAPHICS}>
        <GarmentViewer pen={pen.isOn ? pen : null} pieceFlags={pieceFlags}
          scene={scene}
          live={live.link}
          tape={tape} arrange={arrange}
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
          selectedPieces={picking.shown} isShaping={picking.canShape && !isPosing && !live.isManual && !isDetail && !tape.isOn && !arrange.isOn} seamPick={selection.pickSeam && selection.showSeams !== false ? { picked: selection.pickedSeam ?? null, onPick: selection.pickSeam } : undefined}
          onPick={tape.isOn ? () => undefined : picking.pick}
          pictureAsk={capture.count} still={{ asked: still.asked, onTaken: still.taken }}
          onPicture={(taken) => (taken ? downloadFile(taken, garmentFileName(name, "png"), "image/png") : capture.fail())}
          isFilming={capture.isFilming}
          onFilmed={(video, type) => {
            capture.filmed(video !== null);
            if (video) downloadFile(video, garmentFileName(name, type.startsWith("video/mp4") ? "mp4" : "webm"), type);
          }}
        />
      </PieceGraphicsContext></div>
      <ViewerNotices hint={live.isOn ? liveText : stillText}>
        {!isDetail && selection.selectedPiece && <p className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">
          {t.studio.viewer.selected} {pieceLabel({ id: selection.selectedPiece, name: spec.freePieces?.find(({ id }) => id === selection.selectedPiece)?.name }, t.pattern.pieces)}</p>}
        {live.hasFailed && <p role="alert" className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] text-bad">{t.studio.viewer.liveFailed}</p>}
        {!live.isOn && <FittingStatus isFitting={isFitting} hasFailed={hasFailed} isTooLong={isTooLong} onRetry={retry} />}
      </ViewerNotices>
      <ViewerToolStrip view={camera.view} onView={camera.showView} isLive={live.isOn} isDetail={isDetail} onToggleDetail={toggleDetail} isExploded={selection.isExploded} onToggleExploded={selection.toggleExploded} />
      {isTop && !live.isManual && <UnderGarmentPicker value={underKind} onChange={setUnderKind} />}
      {pen.isOn && <PenPanel pen={pen} />}{mover.isOn && <PieceMovePanel hasPiece={mover.hasPiece} isMoved={mover.isMoved} step={mover.step} onNudge={mover.nudge} onReset={mover.reset} />}
      {still.isOpen && <StillDialog isRendering={still.asked !== null} hasFailed={still.hasFailed} onRender={still.render} onClose={still.close} />}
      {!isDetail && <ShapeBar />}
      <FitMapPicker map={fitMap} reading={reading} isLive={live.isOn} onChange={setFitMap} />
      <EaseWindow spec={spec} mannequin={mannequin} garment={garment} body={scene.body} />{saved && <div className="contents md:hidden"><GarmentDownloads garment={saved} dye={dye} name={name} hasFailed={capture.hasFailed} isFilming={capture.isFilming} isLow={isTop} onPicture={capture.ask} onFilm={capture.film} onObj={() => savers?.obj()} /></div>}
      </div>
    </section>
  );
}
