import { useCallback, useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { UndraftedDetail } from "@/types/ai";
import type { PhotoLook } from "@/types/fabric";
import type { Locale } from "@/types/i18n";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentSpec } from "@/types/pattern";
import { garmentTitle } from "../_features/garmentTitle";
import { pieceDetails } from "../_features/pieceDetails";
import { useBodyProfile } from "../_features/useBodyProfile";
import type { SavedDesign } from "../_features/savedDesignSchema";
import { useDesignAutosave } from "../_features/useDesignAutosave";
import { useCanvasView } from "../_features/useCanvasView";
import { useFabricChoice } from "../_features/useFabricChoice";
import { useFabricLibrary } from "../_features/useFabricLibrary";
import FabricObjects from "./FabricObjects";
import PieceFabricSelect from "./PieceFabricSelect";
import { useMannequinSettings } from "../_features/useMannequinSettings";
import { usePatternExport } from "../_features/usePatternExport";
import { usePieceSelection } from "../_features/usePieceSelection";
import { usePromptAnalyzer } from "../_features/usePromptAnalyzer";
import { useStudioPhoto } from "../_features/useStudioPhoto";
import { useStudioState } from "../_features/useStudioState";
import { useTheme } from "@/lib/theme/useTheme";
import { useViewMode } from "../_features/useViewMode";
import GarmentPanel from "./GarmentPanel";
import MeasureDialog from "./MeasureDialog";
import PatternCanvas from "./PatternCanvas";
import PhotoReference from "./PhotoReference";
import PieceDetailPanel from "./PieceDetailPanel";
import PropertyEditor from "./PropertyEditor";
import StudioHeader from "./StudioHeader";
import StudioSidebar from "./StudioSidebar";
import StudioStatusBar from "./StudioStatusBar";

type StudioWorkspaceProps = {
  initialSpec: GarmentSpec; initialPrompt: string; initialLook?: PhotoLook; showPhoto: boolean; photoDetails: UndraftedDetail[]; restoreSaved: boolean; locale: Locale;
};

export default function StudioWorkspace({ initialSpec, initialPrompt, initialLook, showPhoto, photoDetails, restoreSaved, locale }: StudioWorkspaceProps) {
  const t = useDictionary();
  const [internalLines, setInternalLines] = useState<NonNullable<SavedDesign["internalLines"]>>([]);
  const studio = useStudioState(initialSpec, t.sewing);
  const analyzer = usePromptAnalyzer(studio.spec, studio.setSpec, initialPrompt);
  const canvasView = useCanvasView();
  const exporter = usePatternExport(studio.pattern, t.pattern.print);
  const theme = useTheme();
  const { viewMode, setViewMode } = useViewMode();
  const fabric = useFabricChoice(initialLook);
  const photo = useStudioPhoto(showPhoto);
  const { material, setMaterial } = fabric;
  const library = useFabricLibrary(material, setMaterial, fabric.dye);
  const { restore: restoreLibrary } = library;
  const { mannequin, changeMannequin, resetAvatar, look, setLook } = useMannequinSettings();
  const selection = usePieceSelection();
  const { setSpec } = studio, { setPicked } = fabric;
  const restoreDesign = useCallback(({ spec, internalLines, fabricLibrary, ...picked }: SavedDesign) => { setSpec(spec); setPicked(picked); setInternalLines(internalLines ?? []); restoreLibrary(fabricLibrary); }, [setSpec, setPicked, restoreLibrary]);
  const saveStatus = useDesignAutosave({ spec: studio.spec, picked: fabric.picked, internalLines, fabricLibrary: library.saved, shouldRestore: restoreSaved, onRestore: restoreDesign });
  const details = pieceDetails(studio.pattern, selection.selectedPiece);
  const body = useBodyProfile();
  const reference = photo && <PhotoReference photo={photo} details={photoDetails} look={{ spec: studio.spec, fabric: fabric.material, print: fabric.dye.print }} />;

  return (
    <div className={`uran ${theme.isDark ? "" : "light"} flex min-h-screen flex-col bg-app font-sans text-ink lg:h-screen lg:overflow-hidden`}>
      {/* While the measurement dialog is open, the studio behind it is out of reach for Tab and screen readers. */}
      <div inert={body.isDialogOpen} className="contents">
        <StudioHeader
          title={garmentTitle(studio.spec, t.studio.title)}
          locale={locale}
          isDark={theme.isDark}
          saveStatus={saveStatus}
          viewMode={viewMode}
          onViewMode={setViewMode}
          onToggleTheme={theme.toggleTheme}
          onDownloadSvg={exporter.saveSvg}
          onPrint={exporter.savePdf}
        />
        <div className="flex flex-1 flex-col-reverse lg:grid lg:min-h-0 lg:grid-cols-[320px_minmax(0,1fr)_272px]">
          <StudioSidebar
            spec={studio.spec}
            steps={studio.steps}
            yardage={studio.yardage}
            material={material}
            mannequin={mannequin}
            onMaterial={setMaterial}
            onMannequin={changeMannequin}
            onResetAvatar={resetAvatar}
            onSizeToAvatar={({ bust, waist, hip }) => setSpec((current) => ({ ...current, measurements: { ...current.measurements, chest: bust, waist, hip } }))}
            look={look}
            onLook={setLook}
            dye={fabric.dye}
            colourways={fabric.colourways}
            analyzer={analyzer}
            wearer={body.profile?.wearer ?? null}
            onKind={studio.setKind}
            onMeasurement={studio.setMeasurement}
            onOpenMeasureDialog={body.openDialog}
            onStyle={studio.setStyle}
            onDye={fabric.changeDye}
          />
          <div className="relative flex flex-col lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
            {viewMode !== "pattern" && <GarmentPanel mannequin={mannequin} look={look} material={material} spec={studio.spec} dye={fabric.dye} tuning={library.tuning} pieceFabrics={library.pieceFabrics} pieceLooks={library.pieceLooks} selection={selection} />}
            <PatternCanvas
              internalLines={internalLines} onInternalLines={setInternalLines}
              pattern={studio.pattern}
              material={material} spec={studio.spec} onMeasurement={studio.setMeasurement}
              svgRef={exporter.svgRef}
              message={exporter.message}
              isHidden={viewMode === "3d"}
              view={canvasView}
              selectedPiece={selection.selectedPiece}
              onSelectPiece={selection.selectPiece}
            />
            {reference}
            {details && <PieceDetailPanel details={details} onClose={() => selection.selectPiece(null)}><PieceFabricSelect value={library.assignments[details.piece.id]} fabrics={library.additional} onChange={(id) => library.assign(details.piece.id, id)} /></PieceDetailPanel>}
          </div>
          <PropertyEditor material={library.current.fabric} dye={library.selected === "main" ? fabric.dye : { hex: library.current.hex, print: "plain", printHex: library.current.hex }} tuning={library.current.tuning}
            onMaterial={library.preset} onProperty={library.property} onReset={library.reset} onColor={library.selected === "main" ? (hex) => fabric.changeDye({ hex }) : library.color}
            objects={<FabricObjects library={library} pieces={studio.pattern.pieces} material={material} dye={fabric.dye} />} />
        </div>
        <StudioStatusBar pattern={studio.pattern} yardage={studio.yardage} material={material} />
      </div>
      {body.isDialogOpen && (
        <MeasureDialog
          profile={body.profile}
          measurements={{ ...studio.spec.measurements, ...(mannequin.girths && { chest: mannequin.girths.bust, waist: mannequin.girths.waist, hip: mannequin.girths.hip }) }}
          onFinish={({ profile, measurements: { chest, waist, hip, length, sleeve } }) => {
            // The body measured is the avatar's; the garment's size is its own (Size tab), so it takes only the lengths asked
            // for: a tee's length and sleeve, other garments keep theirs.
            changeMannequin({ girths: { bust: chest, waist, hip }, ...(profile.wearer && { gender: profile.wearer === "woman" ? "female" : "male" }) });
            setSpec((current) => (garmentKind(current) === "tee" ? { ...current, measurements: { ...current.measurements, length, sleeve } } : current));
            body.save(profile);
          }}
          onSkip={body.skip}
        />
      )}
    </div>
  );
}
