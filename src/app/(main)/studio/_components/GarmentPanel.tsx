import type { FabricDye, FabricId } from "@/types/fabric";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { UNDER_GARMENTS } from "@/lib/garment/underGarments";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { UnderKind } from "@/types/drape";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec, PieceId } from "@/types/pattern";
import { useCameraView } from "../_features/useCameraView";
import { useDrapedGarment } from "../_features/useDrapedGarment";
import { useLiveCloth } from "../_features/useLiveCloth";
import ExplodeToggle from "./ExplodeToggle";
import FittingStatus from "./FittingStatus";
import SimulateToggle from "./SimulateToggle";
import TightnessToggle from "./TightnessToggle";
import ViewerControls from "./ViewerControls";
import ViewerLoading from "./ViewerLoading";
import FabricDetailToggle from "./FabricDetailToggle";
import UnderGarmentPicker from "./UnderGarmentPicker";

// three.js is large and browser-only: load it on the client, after the page is interactive.
const GarmentViewer = dynamic(() => import("./GarmentViewer"), { ssr: false, loading: ViewerLoading });

type GarmentPanelProps = {
  spec: GarmentSpec;
  dye: FabricDye;
  material: FabricId;
  mannequin: MannequinSettings;
  look?: MannequinLook;
  construction?: "ruffle";
  selection: {
    selectedPiece: PieceId | null;
    isExploded: boolean;
    clickGarmentPiece: (piece: PieceId) => void;
    toggleExploded: () => void;
  };
};

export default function GarmentPanel({ spec, dye, material, mannequin, look = "sculpted", selection, construction }: GarmentPanelProps) {
  const t = useDictionary();
  const camera = useCameraView();
  const [underKind, setUnderKind] = useState<UnderKind | null>(null);
  const isTop = garmentKind(spec) === "tee" && !construction;
  const under = useMemo(() => (isTop && underKind ? { spec: applyGarmentKind(spec, underKind), fabric: UNDER_GARMENTS[underKind].fabric } : undefined), [isTop, underKind, spec]);
  const { scene, isFitting, hasFailed, retry } = useDrapedGarment(spec, material, mannequin, construction, under);
  const live = useLiveCloth(spec, material, mannequin, construction);
  const [isTightnessShown, setIsTightnessShown] = useState(false);
  const isDetail = camera.view === "detail" && !selection.isExploded;
  const toggleDetail = () => {
    if (selection.isExploded) selection.toggleExploded();
    camera.showView(isDetail ? "front" : "detail");
  };
  const simulate = () => {
    if (selection.isExploded) selection.toggleExploded();
    if (isDetail) camera.showView("front");
    live.start();
  };
  const liveText = live.phase === null ? t.studio.viewer.liveStarting : live.phase === "sewing" ? t.studio.viewer.liveSewing : t.studio.viewer.liveHint;
  const stillText = isDetail ? `${t.studio.material.names[material]} · ${t.studio.viewer.detailHint}` : t.studio.viewer.hint;

  return (
    <section aria-label={t.studio.viewer.stageLabel} aria-busy={isFitting} className="stage relative min-h-[60vh] min-w-0 flex-1 lg:min-h-0">
      <div className="absolute inset-0">
        <GarmentViewer
          scene={scene}
          live={live.link}
          look={look}
          material={material}
          dye={dye}
          view={camera.view}
          viewRequest={camera.request}
          isExploded={selection.isExploded}
          isTightnessShown={isTightnessShown}
          selectedPiece={selection.selectedPiece}
          onPick={selection.clickGarmentPiece}
        />
      </div>
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-col items-center gap-2">
        <p className="rounded-md border border-line bg-surface/85 px-3 py-1.5 text-center text-[13px] text-ink-2 backdrop-blur">
          {live.isOn ? liveText : stillText}
        </p>
        {!isDetail && selection.selectedPiece && (
          <p className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">
            {t.studio.viewer.selected} {t.pattern.pieces[selection.selectedPiece]}
          </p>
        )}
        {live.hasFailed && <p role="alert" className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] text-bad">{t.studio.viewer.liveFailed}</p>}
        {!live.isOn && <FittingStatus isFitting={isFitting} hasFailed={hasFailed} onRetry={retry} />}
      </div>
      <ViewerControls active={camera.view} onSelect={camera.showView} />
      {isTop && !live.isOn && <UnderGarmentPicker value={underKind} onChange={setUnderKind} />}
      <TightnessToggle isShown={isTightnessShown} onToggle={() => setIsTightnessShown((isShown) => !isShown)} />
      <SimulateToggle isOn={live.isOn} onStart={simulate} onStop={live.stop} />
      {!live.isOn && <FabricDetailToggle active={isDetail} onToggle={toggleDetail} />}
      {!live.isOn && <ExplodeToggle isExploded={selection.isExploded} onToggle={selection.toggleExploded} />}
    </section>
  );
}
