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
import type { FitMap, FitReading, MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { useCameraView } from "../_features/useCameraView";
import { useStudioDrape } from "../_features/useStudioDrape"; import { usePhotoStep } from "@/lib/journey/usePhotoStep";
import { useGarmentCommands } from "../_features/useGarmentCommands";
import { useTapeMeasure } from "../_features/useTapeMeasure";
import { useArrangement } from "../_features/useArrangement";
import EaseWindow from "./EaseWindow";
import FittingStatus from "./FittingStatus";
import Garment3DToolbar from "./Garment3DToolbar";
import FitMapPicker from "./FitMapPicker";
import ViewerLoading from "./ViewerLoading";
import ViewerToolStrip from "./ViewerToolStrip"; import PieceMovePanel from "./PieceMovePanel"; import { usePieceMover } from "../_features/usePieceMover";
import UnderGarmentPicker from "./UnderGarmentPicker";
import ViewerNotices from "./ViewerNotices";
import ShapeBar from "./ShapeBar";
import { usePickToShape } from "../_features/usePickToShape";
import { viewerHint } from "../_features/viewerHint";
import { usePublishSewingStage } from "../_features/usePublishSewingStage";
import { useSewingSound } from "../_features/useSewingSound"; import { useSoundSetting } from "../_features/useSoundSetting";
import { useClothSpec } from "../_features/useClothSpec";
import { useWornOutfit } from "../_features/useWornOutfit";

// three.js is large and browser-only: load it on the client, after the page is interactive.
import ReadyModelView from "./ReadyModelView";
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
  construction?: "ruffle";
  selection: { selectedPiece: ClothPieceId | null; selectedPieces: ClothPieceId[]; clickGarmentPiece: (piece: ClothPieceId, isAdding: boolean) => void; pickedSeam?: string | null; pickSeam?: (seam: string | null) => void; showSeams?: boolean };
  /** Changes the garment: arrangement points (C6) put pieces on the body. */
  onSpec?: Dispatch<SetStateAction<GarmentSpec>>;
  /** Garments worn under this one (D12), innermost first; while there are any, the old "Underneath" pick is off. */ outfit?: OutfitGarment[]; pieceFlags?: import("@/types/pieceFlags").PieceFlags;
};

/** Without other fabrics nothing has a colour of its own; without changes every fabric looks as its preset. */
const NONE = {};
export default function GarmentPanel({ spec: design, dye, material, mannequin, selection, construction, tuning, pieceFabrics, pieceContacts, pieceColours = NONE, fabricLooks = NONE, outfit: dressed, pieceFlags, onSpec }: GarmentPanelProps) {
  const t = useDictionary(), spec = useClothSpec(design); // graphics (F4) are drawn, never draped
  const outfit = useWornOutfit(dressed);
  const camera = useCameraView();
  const [underKind, setUnderKind] = useState<UnderKind | null>(null);
  const isTop = garmentKind(spec) === "tee" && !construction && !outfit?.length;
  const under = useMemo(() => (isTop && underKind ? { spec: applyGarmentKind(spec, underKind), fabric: UNDER_GARMENTS[underKind].fabric } : undefined), [isTop, underKind, spec]);
  const { scene, isFitting, hasFailed, isTooLong, isDeelClothOut, retry, worn, live, free } = useStudioDrape({ spec, fabric: material, mannequin, construction, under, tuning, pieceFabrics, pieceContacts, outfit });
  const picking = usePickToShape(selection.selectedPieces, selection.clickGarmentPiece);
  usePhotoStep("image_generated", Boolean(scene.garment)); usePhotoStep("generation_failed", hasFailed);
  const [fitMap, setFitMap] = useState<FitMap | null>(null);
  // A reading belongs to the garment it was taken on.
  const [read, setRead] = useState<{ on: unknown; reading: FitReading } | null>(null);
  const reading = fitMap && read?.on === scene.garment ? read.reading : null;
  const isVest = garmentKind(spec) === "vest", soundSetting = useSoundSetting(), sound = useSewingSound(live.link, live.isManual, soundSetting.isOn, isVest);
  const simulate = () => { if (outfit?.length && !worn) return; // over an outfit, once its finished cloth is there to sew over; never under a garment (D-65)
    sound.unlock(); live.start(); };
  const garment = !live.isOn ? scene.garment : null;
  const tape = useTapeMeasure(scene.garment, scene.body, !live.isOn);
  const parts = scene.garment?.parts ?? live.link?.parts ?? null, canPlace = !live.isManual;
  const arrange = useArrangement(spec, onSpec, parts, selection.selectedPiece, canPlace), mover = usePieceMover(spec, onSpec, parts, selection.selectedPiece, canPlace);
  useGarmentCommands({
    live: { isOn: live.isOn, start: simulate, stop: live.stop },
    camera: { view: camera.view, showView: camera.showView },
  });
  // The server is sewing the finer cloth: a minute in which the live cloth and the previews go on taking changes.
  const isSewing = isFitting && !live.isManual && picking.canShape;
  usePublishSewingStage(live.stage);
  const stageTitle = live.stage !== null && live.link?.stages ? t.sewing.vestSteps[live.stage]?.title : undefined;
  const stage = stageTitle ? { step: live.stage! + 1, count: live.link!.stages!.length, title: stageTitle } : undefined;
  const hint = viewerHint(t, { live, stage, isFree: free.isFinal, isTaping: tape.isOn, isArranging: arrange.isOn, isSewing, isPicked: picking.isPicked, isTapToShape: picking.isTapToShape });

  return (
    <section aria-label={t.studio.viewer.stageLabel} aria-busy={isFitting || (live.isOn && !live.isManual && !free.isFinal)} className="studio-stage flex min-h-[60vh] min-w-0 flex-1 flex-col max-md:min-h-0 lg:min-h-0">
      <Garment3DToolbar isLive={free.isFinal ? live.isManual : live.isOn} isRunning={live.isManual} onSimulate={simulate} onStop={live.stop} onFine={free.isFinal ? free.askFine : undefined} tape={tape} onNextStep={stage ? () => { sound.skip(); live.nextStage(); } : undefined} sound={isVest ? soundSetting : undefined} />
      <div className="@container relative min-h-0 flex-1">
      <div className="absolute inset-0">
        <GarmentViewer pieceFlags={pieceFlags}
          scene={scene}
          live={live.link}
          tape={tape} arrange={arrange}
          pieceFabrics={pieceFabrics} pieceColours={pieceColours}
          fabricLooks={fabricLooks}
          material={material} dye={dye}
          view={camera.view}
          viewRequest={camera.request}
          fitMap={fitMap}
          onRead={(taken) => setRead({ on: scene.garment, reading: taken })}
          selectedPieces={picking.shown} isShaping={picking.canShape && !live.isManual && !tape.isOn && !arrange.isOn} seamPick={selection.pickSeam && selection.showSeams !== false ? { picked: selection.pickedSeam ?? null, onPick: selection.pickSeam } : undefined}
          onPick={tape.isOn ? () => undefined : picking.pick}
        />
      </div>
      <ViewerNotices hint={hint} isWorking={isSewing && live.isOn}>
        {selection.selectedPiece && <p className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">
          {t.studio.viewer.selected} {pieceLabel({ id: selection.selectedPiece, name: spec.freePieces?.find(({ id }) => id === selection.selectedPiece)?.name }, t.pattern.pieces)}</p>}
        {live.hasFailed && <p role="alert" className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] text-bad">{t.studio.viewer.liveFailed}</p>}
        {!live.isOn && <FittingStatus isFitting={isFitting} hasFailed={hasFailed} isTooLong={isTooLong} isDeelClothOut={isDeelClothOut} onRetry={retry} />}
      </ViewerNotices>
      <ViewerToolStrip view={camera.view} onView={camera.showView} />
      {isTop && !live.isManual && <UnderGarmentPicker value={underKind} onChange={setUnderKind} />}
      {mover.isOn && <PieceMovePanel hasPiece={mover.hasPiece} isMoved={mover.isMoved} step={mover.step} onNudge={mover.nudge} onReset={mover.reset} />}
      <ShapeBar isSewing={isSewing} />
      <FitMapPicker map={fitMap} reading={reading} isLive={live.isOn} onChange={setFitMap} />
      <EaseWindow spec={spec} mannequin={mannequin} garment={garment} body={scene.body} />
      {isVest && <ReadyModelView />}
      </div>
    </section>
  );
}
