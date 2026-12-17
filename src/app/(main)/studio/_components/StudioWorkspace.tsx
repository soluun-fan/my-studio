import { type CSSProperties, useCallback } from "react";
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
import { usePromptAnalyzer } from "../_features/usePromptAnalyzer";
import { useStudioPhoto } from "../_features/useStudioPhoto";
import { useProjectFile } from "../_features/useProjectFile";
import { useLibraryLoader } from "../_features/useLibraryLoader";
import { usePieceLayout } from "../_features/usePieceLayout";
import { withPieceScale } from "../_features/withPieceScale"; import { withPieceParticles } from "../_features/withPieceParticles";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { useStudioHistory } from "../_features/useStudioHistory";
import { useWorkspaceCommands } from "../_features/useWorkspaceCommands";
import { useStudioState } from "../_features/useStudioState";
import { useTheme } from "@/lib/theme/useTheme";
import { useWorkspaceLayout } from "../_features/useWorkspaceLayout"; import { useStudioStep } from "../_features/useStudioStep";
import SplitHandle from "./SplitHandle";
import SelectionSection from "./SelectionSection";
import { StudioSettingsContext } from "../_features/StudioSettingsContext";
import { useSettingsState } from "../_features/useSettingsState";
import GarmentPanel from "./GarmentPanel";
import LibraryDropZone from "./LibraryDropZone";
import StudioMeasureDialog from "./StudioMeasureDialog";
import PatternCanvas from "./PatternCanvas";
import PhotoReference from "./PhotoReference";
import PieceDetailPanel from "./PieceDetailPanel";
import PropertyEditor from "./PropertyEditor";
import StudioHeader from "./StudioHeader";
import StudioSidebar from "./StudioSidebar";
import StudioStatusBar from "./StudioStatusBar";
import OutfitSection from "./OutfitSection";
import PieceList from "./PieceList";
import ColourwayList from "./ColourwayList";
import SeamList from "./SeamList";
import { usePieceFlags } from "../_features/usePieceFlags"; import { usePieceClipboard } from "../_features/usePieceClipboard"; import { useZipperCommands } from "../_features/useZipperCommands"; import { useTieCommand } from "../_features/useTieCommand"; import { useCutHalfFabric } from "../_features/useCutHalfFabric";
import type { FreePieceId } from "@/types/freePiece";
import { useOutfit } from "../_features/useOutfit";
import { wornAsEdited } from "../_features/wornAsEdited";
import { useTopstitchStudio } from "../_features/useTopstitchStudio";
import { TopstitchContext } from "../_features/TopstitchContext"; import { ButtonsContext } from "../_features/ButtonsContext"; import { useButtonStudio } from "../_features/useButtonStudio";

type StudioWorkspaceProps = { initialSpec: GarmentSpec; initialPrompt: string; initialLook?: PhotoLook; showPhoto: boolean; photoDetails: UndraftedDetail[]; restoreSaved: boolean; locale: Locale };

export default function StudioWorkspace({ initialSpec, initialPrompt, initialLook, showPhoto, photoDetails, restoreSaved, locale }: StudioWorkspaceProps) {
  const t = useDictionary();
  const studio = useStudioState(initialSpec, t.sewing);
  const analyzer = usePromptAnalyzer(studio.spec, studio.setSpec, initialPrompt);
  const exporter = usePatternExport(studio.pattern, garmentKind(studio.spec), t.studio.customize.kinds[garmentKind(studio.spec)], t.pattern.print);
  const theme = useTheme(), layout = useWorkspaceLayout(), guide = useStudioStep(layout.setViewMode), settings = useSettingsState();
  const viewMode = guide.isGuided && layout.viewMode === "split" ? "3d" : layout.viewMode, showProperties = layout.showProperties && !guide.isGuided;
  const fabric = useFabricChoice(initialLook);
  const photo = useStudioPhoto(showPhoto), { material, setMaterial } = fabric;
  const physics = useFabricTuning(material);
  const { pieceFabrics, setPieceFabric, colours, setFabricColour, restore: restorePieces } = usePieceFabrics(), contacts = usePieceContacts();
  const { mannequin, changeMannequin, resetAvatar, look, setLook, restoreMannequin } = useMannequinSettings();
  const fabricLooks = useFabricLooks(), canvasView = useCanvasView();
  const selection = usePieceSelection();
  const { setSpec } = studio, { setPicked } = fabric, pieceLayout = usePieceLayout(garmentKind(studio.spec), restoreSaved);
  const restoreDesign = useCallback(({ spec, ...picked }: SavedDesign) => { setSpec(spec); setPicked(picked); }, [setSpec, setPicked]);
  const saveStatus = useDesignAutosave({ spec: studio.spec, picked: fabric.picked, shouldRestore: restoreSaved, onRestore: restoreDesign });
  useFabricsAutosave({ material, tuning: physics.tuning, pieceFabrics, pieceContacts: contacts.pieceContacts, colours, looks: fabricLooks.looks, shouldRestore: restoreSaved, onRestore: (saved) => {
    setMaterial(saved.material); physics.restore(saved.material, saved.tuning); restorePieces(saved); contacts.restore(saved.pieceContacts); fabricLooks.restoreLooks(saved.looks);
  } });
  const outfit = useOutfit(restoreSaved), flags = usePieceFlags(restoreSaved, selection.selectedPiece), topstitch = useTopstitchStudio(garmentKind(studio.spec), restoreSaved, studio.pattern, studio.spec.freePieces), buttons = useButtonStudio(garmentKind(studio.spec), restoreSaved, studio.pattern, studio.spec.freePieces); usePieceClipboard({ spec: studio.spec, pattern: studio.pattern, flags: flags.flags, selection, drawn: studio.freePieces }); useZipperCommands(studio.spec, setSpec, selection.pickedSeam); useTieCommand(studio.spec, studio.pattern, setSpec, selection.pickedEdge); useCutHalfFabric(studio.internalLines.lastCut, pieceFabrics, setPieceFabric);
  const history = useStudioHistory({
    spec: studio.spec, setSpec, picked: fabric.picked, setPicked, material, tuning: physics.tuning,
    restoreFabric: (on, tuning) => { setMaterial(on); physics.restore(on, tuning); }, pieceFabrics, colours, restorePieces, pieceContacts: contacts.pieceContacts, restoreContacts: contacts.restore,
    looks: fabricLooks.looks, restoreLooks: fabricLooks.restoreLooks, mannequin, restoreMannequin, layout: pieceLayout.saved, restoreLayout: pieceLayout.restoreLayout, outfit: outfit.outfit, restoreOutfit: outfit.restore, pieceFlags: flags.flags, restoreFlags: flags.restore, topstitches: topstitch.saved, restoreTopstitches: topstitch.restore, buttons: buttons.saved, restoreButtons: buttons.restore,
  }), project = useProjectFile(history, t.project);
  useWorkspaceCommands({ theme, locale, avatar: { mannequin, change: changeMannequin, reset: resetAvatar }, fabric: {
    isTuned: Boolean(physics.tuning), resetPhysics: physics.reset, hasLook: Boolean(fabricLooks.looks[material]), resetLook: () => fabricLooks.resetLook(material),
    canAddColourway: fabric.colourways.canAdd, addColourway: fabric.colourways.add } });
  const library = useLibraryLoader({ setKind: studio.setKind, applyPreset: analyzer.applyPreset, presets: t.studio.presets, changeMannequin, setMaterial, recent: project.recent, openRecent: project.openRecent });
  const details = pieceDetails(studio.pattern, selection.selectedPiece);
  const body = useBodyProfile();
  // The Property Editor and Object Browser: their own column from md up (View menu), under the Library tab on phones (3D first, sticky).
  const fabricPanel = <PropertyEditor selection={<><SelectionSection spec={studio.spec} material={material} details={details} edge={selection.pickedEdge} onSpec={setSpec} />{details && <div className="max-md:hidden"><PieceDetailPanel details={details} onClose={() => selection.selectPiece(null)} isDocked /></div>}</>} browser={{ pieces: <PieceList pieces={studio.pattern.pieces} selected={selection.selectedPieces} onSelect={selection.selectPiece} flags={flags.flags} onHide={flags.toggleHidden} onLock={flags.toggleLocked} onRename={(id, name) => studio.freePieces.change(id as FreePieceId, { name })} />,
            sewing: <SeamList spec={studio.spec} pattern={studio.pattern} picked={selection.pickedSeam} onPick={selection.pickSeam} seams={studio.seams} />, colourways: <ColourwayList dyes={fabric.colourways.dyes} shown={fabric.colourways.shown} canAdd={fabric.colourways.canAdd} onShow={fabric.colourways.show} onAdd={fabric.colourways.add} onRemove={fabric.colourways.remove} />, garments: <OutfitSection edited={studio.spec} outfit={outfit.outfit} canAdd={outfit.canAdd} onAdd={(kind) => outfit.add(kind, studio.spec)} onFabric={outfit.setFabric}
            onMove={outfit.move} onRemove={outfit.remove} onEdit={(index) => history.apply(wornAsEdited(history.snapshot, index), "outfit")} /> }} material={material} dye={fabric.dye} tuning={physics.tuning} onMaterial={setMaterial} onProperty={physics.setProperty} onReset={physics.reset} pieces={{ selected: selection.selectedPiece, drawn: studio.spec.freePieces, fabrics: pieceFabrics, onFabric: setPieceFabric, contacts: contacts.pieceContacts, onContact: contacts.setPieceContact, particles: { all: studio.spec.pieceParticles, onChange: (piece, mm) => setSpec((current) => withPieceParticles(current, piece, mm)) }, colours, onColour: setFabricColour, design: { spec: studio.spec, mannequin }, all: studio.pattern.pieces }}
            looks={{ all: fabricLooks.looks, onChange: (key, value) => fabricLooks.setLook(material, key, value), onReset: () => fabricLooks.resetLook(material), onUpload: (upload) => fabricLooks.setUpload(material, upload) }} />;
  const reference = photo && <PhotoReference photo={photo} details={photoDetails} look={{ spec: studio.spec, fabric: fabric.material, print: fabric.dye.print }} />;

  return (
    <div className={`uran ${theme.isDark ? "" : "light"} ${guide.isGuided ? "guided" : ""} studio flex min-h-screen flex-col bg-app font-sans text-ink max-md:pt-[env(safe-area-inset-top)] max-md:pb-[env(safe-area-inset-bottom)] max-md:[--stage-h:max(50svh,300px)] lg:h-screen lg:overflow-hidden`}>
      {/* While the measurement dialog is open, the studio behind it is out of reach for Tab and screen readers. */}
      <StudioSettingsContext value={settings}><TopstitchContext value={topstitch}><ButtonsContext value={buttons}>
      <div inert={body.isDialogOpen} className="contents">
        <StudioHeader
          title={`${project.name} · ${garmentTitle(studio.spec, t.studio.title)}`}
          locale={locale}
          isDark={theme.isDark}
          saveStatus={saveStatus}
          history={history} project={project}
          layout={layout}
          onToggleTheme={theme.toggleTheme}
          onDownloadSvg={exporter.saveSvg}
          onDownloadDxf={exporter.saveDxf}
          onPrint={exporter.savePdf} guide={guide}
        />
        <div className="flex flex-1 flex-col-reverse max-md:flex-col lg:grid lg:min-h-0" style={{ gridTemplateColumns: guide.isGuided ? "minmax(0,1fr) auto" : `auto minmax(0,1fr)${showProperties ? " 272px" : ""}` }}>
          <StudioSidebar guide={guide} savers={{ onPrint: exporter.savePdf, onSvg: exporter.saveSvg, onDxf: exporter.saveDxf }} isOpen={layout.showLibrary} onToggle={layout.toggleLibrary} spec={studio.spec} steps={studio.steps} yardage={studio.yardage} material={material} mannequin={mannequin}
            onMaterial={setMaterial} onMannequin={changeMannequin} onResetAvatar={resetAvatar}
            onSizeToAvatar={({ bust, waist, hip }) => setSpec((current) => ({ ...current, measurements: { ...current.measurements, chest: bust, waist, hip } }))}
            look={look} onLook={setLook} dye={fabric.dye} colourways={fabric.colourways} analyzer={analyzer} wearer={body.profile?.wearer ?? null}
            onKind={studio.setKind} onMeasurement={studio.setMeasurement} onOpenMeasureDialog={body.openDialog} onStyle={studio.setStyle}
            onDye={fabric.changeDye} library={library} fabricPanel={fabricPanel} />
          <LibraryDropZone onLoad={library.load} className="relative flex flex-col max-md:sticky max-md:top-[env(safe-area-inset-top)] max-md:z-30 max-md:order-first max-md:h-[var(--stage-h)] max-md:bg-app lg:min-h-0 lg:flex-row lg:divide-x lg:divide-line">
            {viewMode !== "pattern" && <div style={{ "--split": `${layout.split * 100}%` } as CSSProperties} className={`flex min-w-0 flex-col lg:min-h-0 ${viewMode === "split" ? "flex-1 lg:shrink-0 lg:grow-0 lg:basis-(--split)" : "flex-1"}`}><GarmentPanel mannequin={mannequin} onMannequin={changeMannequin} look={look} material={material} spec={studio.spec} dye={fabric.dye} tuning={physics.tuning} pieceFabrics={pieceFabrics} pieceContacts={contacts.pieceContacts} pieceColours={colours} fabricLooks={fabricLooks.looks} selection={selection} pieceFlags={flags.flags} outfit={outfit.outfit.length > 0 ? outfit.outfit : undefined} penTarget={{ addAll: studio.freePieces.addAll, sheetRight: studio.pattern.width }} onSpec={setSpec} /></div>}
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
              selectedPiece={selection.selectedPiece} flags={flags.flags} edge={{ picked: selection.pickedEdge, onPick: selection.pickEdge }} seamPick={{ selected: selection.pickedSeam, onPick: selection.pickSeam }}
              onSelectPiece={selection.selectPiece} selectedPieces={selection.selectedPieces} onPickPieces={selection.pickPieces}
            />
            {reference}
            {details && <div className={showProperties ? "contents md:hidden" : "contents"}><PieceDetailPanel details={details} onClose={() => selection.selectPiece(null)} /></div>}
          </LibraryDropZone>
          {showProperties && <div className="contents max-md:hidden">{fabricPanel}</div>}
        </div>
        {!guide.isGuided && <StudioStatusBar pattern={studio.pattern} yardage={studio.yardage} material={material} />}
      </div>
      </ButtonsContext></TopstitchContext></StudioSettingsContext>
      {body.isDialogOpen && <StudioMeasureDialog body={body} spec={studio.spec} setSpec={setSpec} mannequin={mannequin} changeMannequin={changeMannequin} />}
    </div>
  );
}
