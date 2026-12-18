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
import type { FitMap, FitReading, MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { useCameraView } from "../_features/useCameraView";
import { useStudioDrape } from "../_features/useStudioDrape";
import { useGarmentCommands } from "../_features/useGarmentCommands";
import { useTapeMeasure } from "../_features/useTapeMeasure";
import EaseWindow from "./EaseWindow";
import FittingStatus from "./FittingStatus";
import Garment3DToolbar from "./Garment3DToolbar";
import FitMapPicker from "./FitMapPicker";
import ViewerLoading from "./ViewerLoading";
import ViewerToolStrip from "./ViewerToolStrip";
import UnderGarmentPicker from "./UnderGarmentPicker";
import ViewerNotices from "./ViewerNotices";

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
  look?: MannequinLook;
  construction?: "ruffle";
  selection: { selectedPiece: ClothPieceId | null; selectedPieces: ClothPieceId[]; clickGarmentPiece: (piece: ClothPieceId, isAdding: boolean) => void };
  /** Garments worn under this one (D12), innermost first; while there are any, the old "Underneath" pick is off. */ outfit?: OutfitGarment[]; pieceFlags?: import("@/types/pieceFlags").PieceFlags;
};

/** Without other fabrics nothing has a colour of its own; without changes every fabric looks as its preset. */
const NONE = {};
export default function GarmentPanel({ spec, dye, material, mannequin, look = "sculpted", selection, construction, tuning, pieceFabrics, pieceContacts, pieceColours = NONE, fabricLooks = NONE, outfit, pieceFlags }: GarmentPanelProps) {
  const t = useDictionary();
  const camera = useCameraView();
  const [underKind, setUnderKind] = useState<UnderKind | null>(null);
  const isTop = garmentKind(spec) === "tee" && !construction && !outfit?.length;
  const under = useMemo(() => (isTop && underKind ? { spec: applyGarmentKind(spec, underKind), fabric: UNDER_GARMENTS[underKind].fabric } : undefined), [isTop, underKind, spec]);
  const { scene, isFitting, hasFailed, retry, worn, live, free } = useStudioDrape({ spec, fabric: material, mannequin, construction, under, tuning, pieceFabrics, pieceContacts, outfit });
  const [fitMap, setFitMap] = useState<FitMap | null>(null);
  const [wantsPins, setIsPinning] = useState(false);
  const isPinning = wantsPins && live.isManual;
  // A reading belongs to the garment it was taken on.
  const [read, setRead] = useState<{ on: unknown; reading: FitReading } | null>(null);
  const reading = fitMap && read?.on === scene.garment ? read.reading : null;
  const simulate = () => { if (outfit?.length && !worn) return; // over an outfit, once its finished cloth is there to sew over
    live.start(); };
  const garment = !live.isOn ? scene.garment : null;
  const tape = useTapeMeasure(scene.garment, scene.body, !live.isOn);
  useGarmentCommands({
    live: { isOn: live.isOn, isManual: live.isManual, start: simulate, stop: live.stop, unpin: () => live.link?.unpin() }, pins: { isPinning, setIsPinning },
    camera: { view: camera.view, showView: camera.showView },
  });
  const settledText = isPinning ? t.studio.viewer.pinHint : live.isManual ? t.studio.viewer.liveHint : free.isFinal ? t.studio.viewer.liveFree : t.studio.viewer.liveRefining;
  const liveText = live.phase === null ? t.studio.viewer.liveStarting : live.phase === "sewing" ? t.studio.viewer.liveSewing : settledText;
  const stillText = tape.isOn ? t.toolbar.tapeHint : t.studio.viewer.hint;

  return (
    <section aria-label={t.studio.viewer.stageLabel} aria-busy={isFitting} className="studio-stage flex min-h-[60vh] min-w-0 flex-1 flex-col max-md:min-h-0 lg:min-h-0">
      <Garment3DToolbar isLive={free.isFinal ? live.isManual : live.isOn} isRunning={live.isManual} isPinning={isPinning} onSimulate={simulate} onStop={live.stop} onPinning={setIsPinning} onUnpin={() => live.link?.unpin()} onFine={free.isFinal ? free.askFine : undefined} tape={tape} />
      <div className="relative min-h-0 flex-1">
      <div className="absolute inset-0">
        <GarmentViewer pieceFlags={pieceFlags}
          scene={scene}
          live={live.link}
          tape={tape}
          isPinning={isPinning}
          pieceFabrics={pieceFabrics} pieceColours={pieceColours}
          fabricLooks={fabricLooks}
          look={look} material={material} dye={dye}
          view={camera.view}
          viewRequest={camera.request}
          fitMap={fitMap}
          onRead={(taken) => setRead({ on: scene.garment, reading: taken })}
          selectedPieces={selection.selectedPieces}
          onPick={tape.isOn ? () => undefined : selection.clickGarmentPiece}
        />
      </div>
      <ViewerNotices hint={live.isOn ? liveText : stillText}>
        {selection.selectedPiece && <p className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">
          {t.studio.viewer.selected} {pieceLabel({ id: selection.selectedPiece, name: spec.freePieces?.find(({ id }) => id === selection.selectedPiece)?.name }, t.pattern.pieces)}</p>}
        {live.hasFailed && <p role="alert" className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] text-bad">{t.studio.viewer.liveFailed}</p>}
        {!live.isOn && <FittingStatus isFitting={isFitting} hasFailed={hasFailed} onRetry={retry} />}
      </ViewerNotices>
      <ViewerToolStrip view={camera.view} onView={camera.showView} />
      {isTop && !live.isManual && <UnderGarmentPicker value={underKind} onChange={setUnderKind} />}
      <FitMapPicker map={fitMap} reading={reading} isLive={live.isOn} onChange={setFitMap} />
      <EaseWindow spec={spec} mannequin={mannequin} garment={garment} body={scene.body} />
      </div>
    </section>
  );
}
