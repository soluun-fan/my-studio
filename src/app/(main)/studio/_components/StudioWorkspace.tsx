import { useState } from "react";
import type { FabricId } from "@/types/fabric";
import type { MannequinDisplay, MannequinPose } from "@/types/garment3d";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Locale } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import { garmentTitle } from "../_features/garmentTitle";
import { useCanvasView } from "../_features/useCanvasView";
import { useFabricColor } from "../_features/useFabricColor";
import { usePatternExport } from "../_features/usePatternExport";
import { usePieceSelection } from "../_features/usePieceSelection";
import { usePromptAnalyzer } from "../_features/usePromptAnalyzer";
import { useStudioState } from "../_features/useStudioState";
import { useTheme } from "@/lib/theme/useTheme";
import { useViewMode } from "../_features/useViewMode";
import GarmentPanel from "./GarmentPanel";
import PatternCanvas from "./PatternCanvas";
import StudioHeader from "./StudioHeader";
import StudioSidebar from "./StudioSidebar";
import StudioStatusBar from "./StudioStatusBar";

type StudioWorkspaceProps = { initialSpec: GarmentSpec; initialPrompt: string; locale: Locale };

export default function StudioWorkspace({ initialSpec, initialPrompt, locale }: StudioWorkspaceProps) {
  const t = useDictionary();
  const studio = useStudioState(initialSpec, t.sewing.steps);
  const analyzer = usePromptAnalyzer(studio.spec, studio.setSpec, initialPrompt);
  const canvasView = useCanvasView();
  const exporter = usePatternExport(studio.pattern, t.pattern.print);
  const theme = useTheme();
  const { viewMode, setViewMode } = useViewMode();
  const fabric = useFabricColor();
  const [material, setMaterial] = useState<FabricId>("jersey");
  const [mannequinDisplay, setMannequinDisplay] = useState<MannequinDisplay>("shoulders");
  const [mannequinPose, setMannequinPose] = useState<MannequinPose>("relaxed");
  const selection = usePieceSelection();

  return (
    <div className={`uran ${theme.isDark ? "" : "light"} flex min-h-screen flex-col bg-app font-sans text-ink lg:h-screen lg:overflow-hidden`}>
      <StudioHeader
        title={garmentTitle(studio.spec, t.studio.title)}
        locale={locale}
        isDark={theme.isDark}
        viewMode={viewMode}
        onViewMode={setViewMode}
        onToggleTheme={theme.toggleTheme}
        onDownloadSvg={exporter.saveSvg}
        onPrint={exporter.savePdf}
      />
      <div className="flex flex-1 flex-col-reverse lg:grid lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
        <StudioSidebar
          spec={studio.spec}
          steps={studio.steps}
          yardage={studio.yardage}
          material={material}
          mannequinDisplay={mannequinDisplay}
          mannequinPose={mannequinPose}
          onMaterial={setMaterial}
          onMannequinDisplay={setMannequinDisplay}
          onMannequinPose={setMannequinPose}
          fabricHex={fabric.fabricHex}
          analyzer={analyzer}
          onMeasurement={studio.setMeasurement}
          onStyle={studio.setStyle}
          onFabric={fabric.setFabricHex}
        />
        <div className="flex flex-col lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
          {viewMode !== "pattern" && <GarmentPanel mannequinDisplay={mannequinDisplay} mannequinPose={mannequinPose} material={material} spec={studio.spec} pattern={studio.pattern} fabricHex={fabric.fabricHex} selection={selection} />}
          <PatternCanvas
            pattern={studio.pattern}
            svgRef={exporter.svgRef}
            message={exporter.message}
            isHidden={viewMode === "3d"}
            view={canvasView}
            selectedPiece={selection.selectedPiece}
            onSelectPiece={selection.selectPiece}
          />
        </div>
      </div>
      <StudioStatusBar pattern={studio.pattern} yardage={studio.yardage} />
    </div>
  );
}
