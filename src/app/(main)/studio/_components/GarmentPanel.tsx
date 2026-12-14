import type { FabricDye, FabricId } from "@/types/fabric";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { UNDER_GARMENTS } from "@/lib/garment/underGarments";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { UnderKind } from "@/types/drape";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FitMap, FitReading, MannequinLook, MannequinSettings } from "@/types/garment3d";
import type { DeelStyle } from "@/types/deelPattern";
import type { GarmentSpec, PieceId } from "@/types/pattern";
import { useCameraView } from "../_features/useCameraView";
import { useDrapedGarment } from "../_features/useDrapedGarment";
import { useLiveCloth } from "../_features/useLiveCloth";
import { useViewCapture } from "../_features/useViewCapture";
import { garmentFileName } from "../_features/garmentFileName";
import { downloadFile } from "@/lib/projects/downloadFile";
import GarmentDownloads from "./GarmentDownloads";
import ExplodeToggle from "./ExplodeToggle";
import FittingStatus from "./FittingStatus";
import SimulateToggle from "./SimulateToggle";
import FitMapPicker from "./FitMapPicker";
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
  /** A deel's look read from a photo (trim, sash, cuffs), drawn on the 3D deel. */
  deelStyle?: DeelStyle | null;
  /** The photo try-on's picture request: taken once the garment is draped on the model, at rest and whole. */
  tryOnShot?: { key: number; onTaken: (picture: Blob | null) => void } | null;
  /** Told the drape's retry while the last drape failed, else null, so the photo try-on can say so and retry it. */
  onDrapeFailed?: (retry: (() => void) | null) => void;
  selection: {
    selectedPiece: PieceId | null;
    isExploded: boolean;
    clickGarmentPiece: (piece: PieceId) => void;
    toggleExploded: () => void;
  };
};

export default function GarmentPanel({ spec, dye, material, mannequin, look = "sculpted", selection, construction, deelStyle, tryOnShot, onDrapeFailed }: GarmentPanelProps) {
  const t = useDictionary();
  const camera = useCameraView();
  const [underKind, setUnderKind] = useState<UnderKind | null>(null);
  const isTop = garmentKind(spec) === "tee" && !construction;
  const under = useMemo(() => (isTop && underKind ? { spec: applyGarmentKind(spec, underKind), fabric: UNDER_GARMENTS[underKind].fabric } : undefined), [isTop, underKind, spec]);
  const { scene, isFitting, hasFailed, retry } = useDrapedGarment(spec, material, mannequin, construction, under);
  useEffect(() => onDrapeFailed?.(hasFailed ? retry : null), [hasFailed, retry, onDrapeFailed]);
  const live = useLiveCloth(spec, material, mannequin, construction);
  const [fitMap, setFitMap] = useState<FitMap | null>(null);
  // A reading belongs to the garment it was taken on.
  const [read, setRead] = useState<{ on: unknown; reading: FitReading } | null>(null);
  const reading = fitMap && read?.on === scene.garment ? read.reading : null;
  const isDetail = camera.view === "detail" && !selection.isExploded;
  const name = t.studio.customize.kinds[garmentKind(spec)];
  const capture = useViewCapture();
  // The try-on is pictured only once this very garment is draped and seen whole: not mid-drape, laid flat, mapped or simulated.
  const isWorn = Boolean(scene.garment) && scene.spec === spec && !isFitting && !live.isOn && !selection.isExploded && !fitMap;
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
  // The viewport speaks only when it has news: live sewing, or which fabric is under the close-up. The model stays in view.
  const note = live.isOn ? liveText : isDetail ? `${t.studio.material.names[material]} · ${t.studio.viewer.detailHint}` : null;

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
          fitMap={fitMap}
          onRead={(taken) => setRead({ on: scene.garment, reading: taken })}
          selectedPiece={selection.selectedPiece}
          onPick={selection.clickGarmentPiece}
          pictureAsk={capture.count}
          onPicture={(taken) => (taken ? downloadFile(taken, garmentFileName(name, "png"), "image/png") : capture.fail())}
          isFilming={capture.isFilming}
          deelStyle={deelStyle}
          shot={isWorn ? tryOnShot : null}
          onFilmed={(video, type) => {
            capture.filmed(video !== null);
            if (video) downloadFile(video, garmentFileName(name, type.startsWith("video/mp4") ? "mp4" : "webm"), type);
          }}
        />
      </div>
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-col items-center gap-2">
        {note && <p className="rounded-md border border-line bg-surface/85 px-3 py-1.5 text-center text-[13px] text-ink-2 backdrop-blur">{note}</p>}
        {live.hasFailed && <p role="alert" className="rounded-full border border-line bg-surface/90 px-3 py-1 text-[13px] text-bad">{t.studio.viewer.liveFailed}</p>}
        {!live.isOn && <FittingStatus isFitting={isFitting} hasFailed={hasFailed} onRetry={retry} />}
      </div>
      <ViewerControls active={camera.view} onSelect={camera.showView} />
      {isTop && !live.isOn && <UnderGarmentPicker value={underKind} onChange={setUnderKind} />}
      <FitMapPicker map={fitMap} reading={reading} isLive={live.isOn} onChange={setFitMap} />
      <SimulateToggle isOn={live.isOn} onStart={simulate} onStop={live.stop} />
      {!live.isOn && <FabricDetailToggle active={isDetail} onToggle={toggleDetail} />}
      {!live.isOn && scene.garment && <GarmentDownloads garment={scene.garment} dye={dye} name={name} hasFailed={capture.hasFailed} isFilming={capture.isFilming} isLow={isTop} onPicture={capture.ask} onFilm={capture.film} />}
      {!live.isOn && <ExplodeToggle isExploded={selection.isExploded} onToggle={selection.toggleExploded} />}
    </section>
  );
}
