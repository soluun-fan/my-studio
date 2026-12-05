import type { FabricId } from "@/types/fabric";
import dynamic from "next/dynamic";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MannequinDisplay, MannequinPose } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import { useCameraView } from "../_features/useCameraView";
import ExplodeToggle from "./ExplodeToggle";
import ViewerControls from "./ViewerControls";
import ViewerLoading from "./ViewerLoading";
import FabricDetailToggle from "./FabricDetailToggle";

// three.js is large and browser-only: load it on the client, after the page is interactive.
const GarmentViewer = dynamic(() => import("./GarmentViewer"), { ssr: false, loading: ViewerLoading });

type GarmentPanelProps = {
  spec: GarmentSpec;
  pattern: DraftedPattern;
  fabricHex: string;
  material: FabricId;
  mannequinDisplay: MannequinDisplay;
  mannequinPose: MannequinPose;
  selection: {
    selectedPiece: PieceId | null;
    isExploded: boolean;
    clickGarmentPiece: (piece: PieceId) => void;
    toggleExploded: () => void;
  };
};

export default function GarmentPanel({ spec, pattern, fabricHex, material, mannequinDisplay, mannequinPose, selection }: GarmentPanelProps) {
  const t = useDictionary();
  const camera = useCameraView();
  const isDetail = camera.view === "detail" && !selection.isExploded;
  const toggleDetail = () => {
    if (selection.isExploded) selection.toggleExploded();
    camera.showView(isDetail ? "front" : "detail");
  };

  return (
    <section aria-label={t.studio.viewer.stageLabel} className="stage relative min-h-[60vh] min-w-0 flex-1 lg:min-h-0">
      <div className="absolute inset-0">
        <GarmentViewer
          spec={spec}
          pattern={pattern}
          material={material}
          mannequinDisplay={mannequinDisplay}
          mannequinPose={mannequinPose}
          fabricHex={fabricHex}
          view={camera.view}
          viewRequest={camera.request}
          isExploded={selection.isExploded}
          selectedPiece={selection.selectedPiece}
          onPick={selection.clickGarmentPiece}
        />
      </div>
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-col items-center gap-2">
        <p className="rounded-md border border-line bg-surface/85 px-3 py-1.5 text-center text-[13px] text-ink-2 backdrop-blur">
          {isDetail ? `${t.studio.material.names[material]} · ${t.studio.viewer.detailHint}` : t.studio.viewer.hint}
        </p>
        {!isDetail && selection.selectedPiece && (
          <p className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">
            {t.studio.viewer.selected} {t.pattern.pieces[selection.selectedPiece]}
          </p>
        )}
      </div>
      <ViewerControls active={camera.view} onSelect={camera.showView} />
      <FabricDetailToggle active={isDetail} onToggle={toggleDetail} />
      <ExplodeToggle isExploded={selection.isExploded} onToggle={selection.toggleExploded} />
    </section>
  );
}
