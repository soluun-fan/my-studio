import { useCallback } from "react";
import { DEEL_SVG_IDS } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Locale } from "@/types/i18n";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec } from "@/types/pattern";
import { downloadDeelSvg } from "../_features/downloadDeelSvg";
import { garmentTitle } from "../_features/garmentTitle";
import { pieceDetails } from "../_features/pieceDetails";
import { useBodyProfile } from "../_features/useBodyProfile";
import type { SavedDesign } from "../_features/savedDesignSchema";
import { useDesignAutosave } from "../_features/useDesignAutosave";
import { useCanvasView } from "../_features/useCanvasView";
import { useDeelInput } from "../_features/useDeelInput";
import { useFabricChoice } from "../_features/useFabricChoice";
import { useMannequinSettings } from "../_features/useMannequinSettings";
import { usePatternExport } from "../_features/usePatternExport";
import { usePieceSelection } from "../_features/usePieceSelection";
import { usePromptAnalyzer } from "../_features/usePromptAnalyzer";
import { useStudioGarment } from "../_features/useStudioGarment";
import { useStudioState } from "../_features/useStudioState";
import { useTheme } from "@/lib/theme/useTheme";
import { useViewMode } from "../_features/useViewMode";
import DeelWorkspace from "./DeelWorkspace";
import GarmentPanel from "./GarmentPanel";
import MeasureDialog from "./MeasureDialog";
import PatternCanvas from "./PatternCanvas";
import PieceDetailPanel from "./PieceDetailPanel";
import StudioHeader from "./StudioHeader";
import StudioSidebar from "./StudioSidebar";
import StudioStatusBar from "./StudioStatusBar";

type StudioWorkspaceProps = { initialSpec: GarmentSpec; initialPrompt: string; restoreSaved: boolean; locale: Locale; initialGarment?: "deel" };

const saveDeelSvgs = () => {
  downloadDeelSvg(DEEL_SVG_IDS.block, "uran-deel-body.svg");
  downloadDeelSvg(DEEL_SVG_IDS.collar, "uran-deel-collar.svg");
};

export default function StudioWorkspace({ initialSpec, initialPrompt, restoreSaved, locale, initialGarment }: StudioWorkspaceProps) {
  const t = useDictionary();
  const studio = useStudioState(initialSpec, t.sewing);
  const analyzer = usePromptAnalyzer(studio.spec, studio.setSpec, initialPrompt);
  const canvasView = useCanvasView();
  const exporter = usePatternExport(studio.pattern, t.pattern.print);
  const theme = useTheme();
  const { viewMode, setViewMode } = useViewMode();
  const fabric = useFabricChoice();
  const { material, setMaterial } = fabric;
  const { mannequin, changeMannequin } = useMannequinSettings();
  const selection = usePieceSelection();
  const { setSpec } = studio;
  const { setFabricHex } = fabric;
  const restoreDesign = useCallback(
    (design: SavedDesign) => {
      setSpec(design.spec);
      setFabricHex(design.fabricHex);
    },
    [setSpec, setFabricHex],
  );
  const saveStatus = useDesignAutosave({ spec: studio.spec, fabricHex: fabric.pickedHex, shouldRestore: restoreSaved, onRestore: restoreDesign });
  const details = pieceDetails(studio.pattern, selection.selectedPiece);
  const body = useBodyProfile();
  const garment = useStudioGarment(initialGarment, studio.setKind);
  const deel = useDeelInput();
  // The measurement dialog asks for tee measurements; the deel has its own form.
  const isDialogOpen = body.isDialogOpen && !garment.isDeel;

  return (
    <div className={`uran ${theme.isDark ? "" : "light"} flex min-h-screen flex-col bg-app font-sans text-ink lg:h-screen lg:overflow-hidden`}>
      {/* While the measurement dialog is open, the studio behind it is out of reach for Tab and screen readers. */}
      <div inert={isDialogOpen} className="contents">
        <StudioHeader
          title={garment.isDeel ? t.deel.title : garmentTitle(studio.spec, t.studio.title)}
          locale={locale}
          isDark={theme.isDark}
          saveStatus={garment.isDeel ? "idle" : saveStatus}
          viewMode={viewMode}
          onViewMode={setViewMode}
          onToggleTheme={theme.toggleTheme}
          onDownloadSvg={garment.isDeel ? saveDeelSvgs : exporter.saveSvg}
          onPrint={garment.isDeel ? undefined : exporter.savePdf}
        />
        {garment.isDeel ? (
          <DeelWorkspace
            deel={deel}
            look={{ material, fabricHex: fabric.fabricHex, mannequin, onMaterial: setMaterial, onFabric: fabric.setFabricHex, onMannequin: changeMannequin }}
            waist={studio.spec.measurements.waist}
            viewMode={viewMode}
            selection={selection}
            onGarment={garment.chooseGarment}
          />
        ) : (
          <>
            <div className="flex flex-1 flex-col-reverse lg:grid lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)]">
              <StudioSidebar
                spec={studio.spec}
                steps={studio.steps}
                yardage={studio.yardage}
                material={material}
                mannequin={mannequin}
                onMaterial={setMaterial}
                onMannequin={changeMannequin}
                fabricHex={fabric.fabricHex}
                analyzer={analyzer}
                wearer={body.profile?.wearer ?? null}
                onKind={garment.chooseGarment}
                onMeasurement={studio.setMeasurement}
                onOpenMeasureDialog={body.openDialog}
                onStyle={studio.setStyle}
                onFabric={fabric.setFabricHex}
              />
              <div className="relative flex flex-col lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
                {viewMode !== "pattern" && <GarmentPanel mannequin={mannequin} material={material} spec={studio.spec} fabricHex={fabric.fabricHex} selection={selection} />}
                <PatternCanvas
                  pattern={studio.pattern}
                  material={material}
                  svgRef={exporter.svgRef}
                  message={exporter.message}
                  isHidden={viewMode === "3d"}
                  view={canvasView}
                  selectedPiece={selection.selectedPiece}
                  onSelectPiece={selection.selectPiece}
                />
                {details && <PieceDetailPanel details={details} onClose={() => selection.selectPiece(null)} />}
              </div>
            </div>
            <StudioStatusBar pattern={studio.pattern} yardage={studio.yardage} material={material} />
          </>
        )}
      </div>
      {isDialogOpen && (
        <MeasureDialog
          profile={body.profile}
          measurements={studio.spec.measurements}
          onFinish={({ profile, measurements }) => {
            // The wizard asks for a tee length; other garments keep their own.
            setSpec((current) => ({ ...current, measurements: garmentKind(current) === "tee" ? measurements : { ...measurements, length: current.measurements.length } }));
            body.save(profile);
          }}
          onSkip={body.skip}
        />
      )}
    </div>
  );
}
