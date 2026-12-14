import { useCallback } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { UndraftedDetail } from "@/types/ai";
import type { PhotoLook } from "@/types/fabric";
import type { Locale } from "@/types/i18n";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec } from "@/types/pattern";
import { garmentTitle } from "../_features/garmentTitle";
import { pieceDetails } from "../_features/pieceDetails";
import { saveDeelSvgs } from "../_features/saveDeelSvgs";
import { useBodyProfile } from "../_features/useBodyProfile";
import type { SavedDesign } from "../_features/savedDesignSchema";
import { useDesignAutosave } from "../_features/useDesignAutosave";
import { useCanvasView } from "../_features/useCanvasView";
import { useDeelInput } from "../_features/useDeelInput";
import { useFabricChoice } from "../_features/useFabricChoice";
import { useMannequinSettings } from "../_features/useMannequinSettings";
import { usePatternExport } from "../_features/usePatternExport";
import { usePhotoTryOn } from "../_features/usePhotoTryOn";
import { usePieceSelection } from "../_features/usePieceSelection";
import { usePromptAnalyzer } from "../_features/usePromptAnalyzer";
import { useStudioGarment } from "../_features/useStudioGarment";
import { useStudioPhoto } from "../_features/useStudioPhoto";
import { useStudioState } from "../_features/useStudioState";
import { useTheme } from "@/lib/theme/useTheme";
import { useViewMode } from "../_features/useViewMode";
import DeelWorkspace from "./DeelWorkspace";
import GarmentPanel from "./GarmentPanel";
import MeasureDialog from "./MeasureDialog";
import PatternCanvas from "./PatternCanvas";
import PhotoReference from "./PhotoReference";
import PhotoTryOn from "./PhotoTryOn";
import PieceDetailPanel from "./PieceDetailPanel";
import StudioHeader from "./StudioHeader";
import StudioSidebar from "./StudioSidebar";
import StudioStatusBar from "./StudioStatusBar";

type StudioWorkspaceProps = {
  initialSpec: GarmentSpec; initialPrompt: string; initialLook?: PhotoLook; showPhoto: boolean; photoDetails: UndraftedDetail[]; restoreSaved: boolean; locale: Locale; initialGarment?: "deel"; measureFirst?: boolean;
};

export default function StudioWorkspace({ initialSpec, initialPrompt, initialLook, showPhoto, photoDetails, restoreSaved, locale, initialGarment, measureFirst }: StudioWorkspaceProps) {
  const t = useDictionary();
  const studio = useStudioState(initialSpec, t.sewing);
  const analyzer = usePromptAnalyzer(studio.spec, studio.setSpec, initialPrompt);
  const canvasView = useCanvasView();
  const exporter = usePatternExport(studio.pattern, t.pattern.print);
  const theme = useTheme();
  const { viewMode, setViewMode } = useViewMode();
  const fabric = useFabricChoice(initialLook);
  const photo = useStudioPhoto(showPhoto);
  const { material, setMaterial } = fabric;
  const { mannequin, changeMannequin, look, setLook } = useMannequinSettings();
  const selection = usePieceSelection();
  const { setSpec } = studio, { setPicked } = fabric;
  const restoreDesign = useCallback(({ spec, ...picked }: SavedDesign) => { setSpec(spec); setPicked(picked); }, [setSpec, setPicked]);
  // Studio AI from a photo: the model wears the garment first, and the pattern is held back until the try-on is checked.
  const tryOn = usePhotoTryOn(studio.spec, setSpec, fabric, () => viewMode === "pattern" && setViewMode("split"));
  const shownPhoto = tryOn.photoUrl ?? photo, shownDetails = tryOn.photoUrl ? tryOn.details : photoDetails;
  const reference = shownPhoto && <PhotoReference photo={shownPhoto} details={shownDetails} look={{ spec: studio.spec, fabric: fabric.material, print: fabric.dye.print }} />;
  const saveStatus = useDesignAutosave({ spec: studio.spec, picked: fabric.picked, shouldRestore: restoreSaved, onRestore: restoreDesign });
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
          onDownloadSvg={garment.isDeel ? saveDeelSvgs : tryOn.isHoldingPattern ? () => undefined : exporter.saveSvg}
          onPrint={garment.isDeel || tryOn.isHoldingPattern ? undefined : exporter.savePdf}
        />
        {garment.isDeel ? (
          <DeelWorkspace
            deel={deel} photo={photo} measureFirst={measureFirst ?? false}
            look={{ material, dye: fabric.dye, mannequin, display: look, onMaterial: setMaterial, onDye: fabric.changeDye, onMannequin: changeMannequin, onDisplay: setLook }}
            waist={studio.spec.measurements.waist}
            viewMode={viewMode}
            selection={selection}
            reference={reference}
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
                look={look}
                onLook={setLook}
                dye={fabric.dye}
                colourways={fabric.colourways}
                analyzer={analyzer}
                tryOnCard={<PhotoTryOn {...tryOn} />}
                wearer={body.profile?.wearer ?? null}
                onKind={garment.chooseGarment}
                onMeasurement={studio.setMeasurement}
                onOpenMeasureDialog={body.openDialog}
                onStyle={studio.setStyle}
                onDye={fabric.changeDye}
                pieceCard={details && <PieceDetailPanel details={details} onClose={() => selection.selectPiece(null)} />}
              />
              <div className="relative flex flex-col lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
                {viewMode !== "pattern" && <GarmentPanel mannequin={mannequin} look={look} material={material} spec={studio.spec} dye={fabric.dye} selection={selection} tryOnShot={tryOn.shot} onDrapeFailed={tryOn.reportDrape} />}
                <PatternCanvas
                  pattern={studio.pattern} material={material} svgRef={exporter.svgRef} message={exporter.message} isHidden={viewMode === "3d"}
                  isHeld={tryOn.isHoldingPattern} view={canvasView} selectedPiece={selection.selectedPiece} onSelectPiece={selection.selectPiece}
                />
                {reference}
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
