import { type CSSProperties, useCallback, useMemo } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { UndraftedDetail } from "@/types/ai";
import type { PhotoLook } from "@/types/fabric";
import type { Locale } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import { garmentTitle } from "../_features/garmentTitle";
import { pieceDetails } from "../_features/pieceDetails";
import { useBodyProfile } from "../_features/useBodyProfile";
import type { SavedDesign } from "../_features/savedDesignSchema";
import { useDesignAutosave } from "../_features/useDesignAutosave";
import { useCanvasView } from "../_features/useCanvasView";
import { useFabricChoice } from "../_features/useFabricChoice";
import { useFabricLooks } from "../_features/useFabricLooks";
import { useFabricTuning } from "../_features/useFabricTuning";
import { useFabricsAutosave } from "../_features/useFabricsAutosave";
import { usePieceFabrics } from "../_features/usePieceFabrics";
import { usePieceContacts } from "../_features/usePieceContacts";
import { useMannequinSettings } from "../_features/useMannequinSettings";
import { usePatternExport } from "../_features/usePatternExport";
import { usePieceSelection } from "../_features/usePieceSelection";
import { useStudioPhoto } from "../_features/useStudioPhoto"; import { usePhotoStep } from "@/lib/journey/usePhotoStep"; import { usePhotoCrops } from "../_features/usePhotoCrops";
import { useProjectFile } from "../_features/useProjectFile";
import { useLibraryLoader } from "../_features/useLibraryLoader";
import { usePieceLayout } from "../_features/usePieceLayout";
import { withPieceScale } from "../_features/withPieceScale";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { useStudioHistory } from "../_features/useStudioHistory";
import { useWorkspaceCommands } from "../_features/useWorkspaceCommands";
import { useStudioState } from "../_features/useStudioState";
import { useTheme } from "@/lib/theme/useTheme";
import { useWorkspaceLayout } from "../_features/useWorkspaceLayout"; import { useStudioStep } from "../_features/useStudioStep";
import SplitHandle from "./SplitHandle";
import SelectionSection from "./SelectionSection";
import { useSettingsState } from "../_features/useSettingsState";
import { StudioSettingsContext } from "../_features/StudioSettingsContext";
import GarmentPanel from "./GarmentPanel";
import LibraryDropZone from "./LibraryDropZone";
import StudioMeasureDialog from "./StudioMeasureDialog";
import PatternCanvas from "./PatternCanvas";
import PhotoReference from "./PhotoReference";
import PieceDetailPanel from "./PieceDetailPanel";
import PropertyEditor from "./PropertyEditor"; import PartColoursPanel from "./PartColoursPanel";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import StudioHeader from "./StudioHeader";
import ProjectActions from "./ProjectActions";
import { usePhotoImport } from "../_features/usePhotoImport";
import StudioSidebar from "./StudioSidebar";
import StudioStatusBar from "./StudioStatusBar";
import OutfitSection from "./OutfitSection";
import PieceList from "./PieceList";
import SeamList from "./SeamList";
import { usePieceFlags } from "../_features/usePieceFlags";
import { usePieceClipboard } from "../_features/usePieceClipboard";
import { useCutHalfFabric } from "../_features/useCutHalfFabric";
import type { FreePieceId } from "@/types/freePiece";
import { useOutfit } from "../_features/useOutfit"; import { ClothLookContext } from "../_features/ClothLookContext"; import { useShapeStudio } from "../_features/useShapeStudio"; import { ShapeContext } from "../_features/ShapeContext";
import { wornAsEdited } from "../_features/wornAsEdited";
import { useTrimsStudio } from "../_features/useTrimsStudio";

type StudioWorkspaceProps = { initialSpec: GarmentSpec; initialLook?: PhotoLook; initialOutfit?: import("@/types/outfit").OutfitGarment[]; showPhoto: boolean; photoDetails: UndraftedDetail[]; restoreSaved: boolean; locale: Locale };

export default function StudioWorkspace({ initialSpec, initialLook, initialOutfit, showPhoto, photoDetails, restoreSaved, locale }: StudioWorkspaceProps) {
  const t = useDictionary();
  const fabric = useFabricChoice(initialLook);
  const studio = useStudioState(initialSpec, t.sewing, fabric.material, fabric.dye.print);
  const exporter = usePatternExport(studio.pattern, garmentKind(studio.spec), t.studio.customize.kinds[garmentKind(studio.spec)], t.pattern.print);
  const theme = useTheme(), layout = useWorkspaceLayout(showPhoto), guide = useStudioStep(layout.setViewMode, !restoreSaved), settings = useSettingsState();
  const viewMode = guide.isGuided && layout.viewMode === "split" ? "3d" : layout.viewMode, showProperties = layout.showProperties && !guide.isGuided; usePhotoStep("pattern_generated", viewMode !== "3d");
  const photo = useStudioPhoto(showPhoto), { material, setMaterial } = fabric, photoImport = usePhotoImport();
  const physics = useFabricTuning(material, initialLook);
  const { pieceFabrics, setPieceFabric, colours, setFabricColour, restore: restorePieces } = usePieceFabrics(), contacts = usePieceContacts();
  const { mannequin, changeMannequin, resetAvatar, restoreMannequin } = useMannequinSettings();
  const fabricLooks = useFabricLooks(), canvasView = useCanvasView();
  const selection = usePieceSelection();
  const { setSpec } = studio, shape = useShapeStudio(studio.spec, studio.setSpec, guide.isGuided), { setPicked } = fabric, pieceLayout = usePieceLayout(garmentKind(studio.spec), restoreSaved);
  const restoreDesign = useCallback(({ spec, ...picked }: SavedDesign) => { setSpec(spec); setPicked(picked); }, [setSpec, setPicked]); usePhotoCrops(showPhoto, setSpec);
  const saveStatus = useDesignAutosave({ spec: studio.spec, picked: fabric.picked, shouldRestore: restoreSaved, onRestore: restoreDesign });
  useFabricsAutosave({ material, tuning: physics.tuning, pieceFabrics, pieceContacts: contacts.pieceContacts, colours, looks: fabricLooks.looks, shouldRestore: restoreSaved, onRestore: (saved) => {
    setMaterial(saved.material); physics.restore(saved.material, saved.tuning); restorePieces(saved); contacts.restore(saved.pieceContacts); fabricLooks.restoreLooks(saved.looks);
  } });
  const outfit = useOutfit(restoreSaved, initialOutfit), flags = usePieceFlags(restoreSaved, selection.selectedPiece); usePieceClipboard({ spec: studio.spec, pattern: studio.pattern, flags: flags.flags, selection, drawn: studio.freePieces, onDeleted: (ids) => { contacts.forget(ids); ids.forEach((id) => setPieceFabric(id, null)); } }); useCutHalfFabric(studio.internalLines.lastCut, pieceFabrics, setPieceFabric);
  useTrimsStudio({ spec: studio.spec, setSpec, pattern: studio.pattern, picked: { seam: selection.pickedSeam, edge: selection.pickedEdge }, pieces: { setContact: contacts.setPieceContact, setFabric: setPieceFabric, colours, setColour: setFabricColour } });
  const history = useStudioHistory({
    spec: studio.spec, setSpec, picked: fabric.picked, setPicked, material, tuning: physics.tuning,
    restoreFabric: (on, tuning) => { setMaterial(on); physics.restore(on, tuning); }, pieceFabrics, colours, restorePieces, pieceContacts: contacts.pieceContacts, restoreContacts: contacts.restore,
    looks: fabricLooks.looks, restoreLooks: fabricLooks.restoreLooks, mannequin, restoreMannequin, layout: pieceLayout.saved, restoreLayout: pieceLayout.restoreLayout, outfit: outfit.outfit, restoreOutfit: outfit.restore, pieceFlags: flags.flags, restoreFlags: flags.restore,
  }), project = useProjectFile(history, t.project);
  useWorkspaceCommands({ avatar: { mannequin, change: changeMannequin, reset: resetAvatar } });
  const library = useLibraryLoader({ setKind: studio.setKind, applyPreset: studio.setSpec, wear: (on, dye) => { setMaterial(on); fabric.changeDye(dye); }, changeMannequin, recent: project.recent, openRecent: project.openRecent });
  const details = pieceDetails(studio.pattern, selection.selectedPiece), clothLook = useMemo(() => ({ spec: studio.spec, setSpec, pattern: studio.pattern, fabric: material, dye: { hex: fabric.dye.hex, print: fabric.dye.print, printHex: fabric.dye.printHex } }), [studio.spec, setSpec, studio.pattern, material, fabric.dye.hex, fabric.dye.print, fabric.dye.printHex]);
  const body = useBodyProfile();
  const piecePrint = <PartColoursPanel selected={selection.selectedPieces} onSelect={selection.selectAll} garment={fabric.dye} />;
  // The Property Editor and Object Browser: their own column from md up (View menu), under the Library tab on phones (3D first, sticky).
  const fabricPanel = <PropertyEditor selection={<><SelectionSection spec={studio.spec} material={material} details={details} edge={selection.pickedEdge} onSpec={setSpec} />{details && <div className="max-md:hidden"><PieceDetailPanel details={details} onClose={() => selection.selectPiece(null)} isDocked /></div>}</>} browser={{ pieces: <PieceList pieces={studio.pattern.pieces} selected={selection.selectedPieces} onSelect={selection.selectPiece} flags={flags.flags} onHide={flags.toggleHidden} onLock={flags.toggleLocked} onRename={(id, name) => studio.freePieces.change(id as FreePieceId, { name })} />,
            sewing: <SeamList spec={studio.spec} pattern={studio.pattern} picked={selection.pickedSeam} onPick={selection.pickSeam} seams={studio.seams} />, garments: <OutfitSection edited={studio.spec} outfit={outfit.outfit} onFabric={outfit.setFabric}
            onMove={outfit.move} onRemove={outfit.remove} onAdd={outfit.add} onHide={outfit.setHidden} onColour={outfit.setColour} onEdit={(index) => history.apply(wornAsEdited(history.snapshot, index), "outfit")} /> }} material={material} dye={fabric.dye} onDye={fabric.changeDye} piecePrint={piecePrint} tuning={physics.tuning} onMaterial={setMaterial} onProperty={physics.setProperty} onReset={physics.reset} pieces={{ selected: selection.selectedPiece, fabrics: pieceFabrics, onFabric: setPieceFabric, colours, nameOf: (id) => pieceLabel(studio.pattern.pieces.find((piece) => piece.id === id) ?? { id }, t.pattern.pieces) }} />;
  const reference = photo && <PhotoReference photo={photo} details={photoDetails} look={{ spec: studio.spec, fabric: fabric.material, print: fabric.dye.print }} studio={{ setSpec, setMaterial, changeDye: fabric.changeDye, dyeHex: fabric.dye.hex }} />;

  return (
    <div className={`uran ${theme.isDark ? "" : "light"} ${guide.isGuided ? "guided" : ""} studio flex min-h-screen flex-col bg-app font-sans text-ink max-md:pt-[env(safe-area-inset-top)] max-md:pb-[env(safe-area-inset-bottom)] max-md:[--stage-h:max(50svh,300px)] lg:h-screen lg:overflow-hidden`}>
      {/* While the measurement dialog is open, the studio behind it is out of reach for Tab and screen readers. */}
      <StudioSettingsContext value={settings}><ShapeContext value={shape}><ClothLookContext value={clothLook}>
      <div inert={body.isDialogOpen} className="contents">
        <StudioHeader
          title={`${project.name} · ${garmentTitle(studio.spec, t.studio.title)}`}
          locale={locale}
          isDark={theme.isDark}
          saveStatus={saveStatus}
          history={history} project={project} photo={photoImport}
          layout={layout}
          onToggleTheme={theme.toggleTheme}
          onDownloadSvg={exporter.saveSvg}
          onPrint={exporter.savePdf} guide={guide}
        />
        <div className="flex flex-1 flex-col-reverse max-md:flex-col lg:grid lg:min-h-0" style={{ gridTemplateColumns: guide.isGuided ? "minmax(0,1fr) auto" : `auto minmax(0,1fr)${showProperties ? " 272px" : ""}` }}>
          <StudioSidebar onViewMode={layout.setViewMode} trimSelection={{ pattern: studio.pattern, edge: selection.pickedEdge, pickEdge: selection.pickEdge, seam: selection.pickedSeam, pickSeam: selection.pickSeam }} guide={guide} savers={{ onPrint: exporter.savePdf, onSvg: exporter.saveSvg, onDxf: exporter.saveDxf }} isOpen={layout.showLibrary} onToggle={layout.toggleLibrary} spec={studio.spec} steps={studio.steps} yardage={studio.yardage} material={material} mannequin={mannequin}
            onMaterial={setMaterial} onMannequin={changeMannequin} onResetAvatar={resetAvatar}
            onSizeToAvatar={({ bust, waist, hip }) => setSpec((current) => ({ ...current, measurements: { ...current.measurements, chest: bust, waist, hip } }))}
            dye={fabric.dye} colourways={fabric.colourways} wearer={body.profile?.wearer ?? null}
            onMeasurement={studio.setMeasurement} onOpenMeasureDialog={body.openDialog} onStyle={studio.setStyle}
            onDye={fabric.changeDye} piecePrint={piecePrint} library={library} fabricPanel={fabricPanel} projectActions={<ProjectActions project={project} onOpenPhoto={photoImport.choose} exporter={exporter} />} />
          <LibraryDropZone onLoad={library.load} className="relative flex flex-col max-md:sticky max-md:top-[env(safe-area-inset-top)] max-md:z-30 max-md:order-first max-md:h-[var(--stage-h)] max-md:bg-app lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
            {viewMode !== "pattern" && <div style={{ "--split": `${layout.split * 100}%` } as CSSProperties} className={`flex min-w-0 flex-col lg:min-h-0 ${viewMode === "split" ? "flex-1 lg:shrink-0 lg:grow-0 lg:basis-(--split)" : "flex-1"}`}><GarmentPanel mannequin={mannequin} material={material} spec={studio.spec} dye={fabric.dye} tuning={physics.tuning} pieceFabrics={pieceFabrics} pieceContacts={contacts.pieceContacts} pieceColours={colours} fabricLooks={fabricLooks.looks} selection={selection} pieceFlags={flags.flags} outfit={outfit.outfit.length > 0 ? outfit.outfit : undefined} onOutfit={outfit} onSpec={setSpec} /></div>}
            {viewMode === "split" && <div className="contents max-md:hidden"><SplitHandle split={layout.split} label={t.studio.header.split} onSplit={layout.setSplit} /></div>}
            <PatternCanvas
              pattern={studio.pattern}
              material={material} spec={studio.spec} onMeasurement={studio.setMeasurement}
              points={{ onMove: studio.movePoint, onReset: studio.resetPoints, onAdd: studio.addPoint, onShape: studio.shapePart }} drawn={studio.freePieces} sewing={studio.seams} internalLines={studio.internalLines} graphics={studio.graphics}
              layout={{ pieces: pieceLayout.layout, onPlace: pieceLayout.place, onScale: (piece, scale) => setSpec((current) => withPieceScale(current, piece, scale)) }}
              svgRef={exporter.svgRef}
              message={exporter.message}
              isHidden={viewMode === "3d"} isHiddenOnPhone={viewMode === "split"}
              view={canvasView}
              selectedPiece={selection.selectedPiece} flags={flags.flags} edge={{ picked: selection.pickedEdge, onPick: selection.pickEdge }} seamPick={{ selected: selection.pickedSeam, onPick: selection.pickSeam, isShown: selection.showSeams }}
              onSelectPiece={selection.selectPiece} selectedPieces={selection.selectedPieces} onPickPieces={selection.pickPieces}
            />
            {reference}
            {details && <div className={showProperties ? "contents md:hidden" : "contents"}><PieceDetailPanel details={details} onClose={() => selection.selectPiece(null)} /></div>}
          </LibraryDropZone>
          {showProperties && <div className="contents max-md:hidden">{fabricPanel}</div>}
        </div>
        {!guide.isGuided && <StudioStatusBar pattern={studio.pattern} yardage={studio.yardage} material={material} />}
      </div>
      </ClothLookContext></ShapeContext></StudioSettingsContext>
      {body.isDialogOpen && <StudioMeasureDialog body={body} spec={studio.spec} setSpec={setSpec} mannequin={mannequin} changeMannequin={changeMannequin} />}
    </div>
  );
}
