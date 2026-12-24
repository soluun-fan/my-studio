import { useState } from "react";
import type { RefObject } from "react";
import type { PieceFlags } from "@/types/pieceFlags";
import { CANVAS_PX_PER_CM } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DraftedPattern, GarmentSpec, MeasurementKey, OutlineSegment, PieceLayout, PiecePlacement, Point } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import type { PartShape } from "@/types/outlineEdits";
import { sheetBoxOf } from "../_features/sheetBoxOf";
import type { ExportMessageKey } from "../_features/usePatternExport";
import { useElementWidth } from "../_features/useElementWidth";
import type { FreePieceChange } from "../_features/useFreePieces";
import { useShapeDraw } from "../_features/useShapeDraw";
import { useScrollToPiece } from "../_features/useScrollToPiece";
import { usePatternCommands } from "../_features/usePatternCommands";
import { useSewingTool } from "../_features/useSewingTool";
import type { Seam } from "@/types/sewing";
import CanvasLegend from "./CanvasLegend";
import type { FabricId } from "@/types/fabric";
import FitNote from "./FitNote";
import Pattern2DToolbar from "./Pattern2DToolbar";
import EditPatternButton from "./EditPatternButton";
import { InternalLinesContext } from "../_features/InternalLinesContext";
import { GraphicStudioContext } from "../_features/GraphicStudioContext"; import { useTurnedSeamCommand } from "../_features/useTurnedSeamCommand";
import GraphicPanel from "./GraphicPanel"; import type { GraphicStudio } from "@/types/pieceGraphic";
import type { InternalLineStudio } from "../_features/useInternalLineStudio";
import { useCutSewCommand } from "../_features/useCutSewCommand";
import type { PatternTool } from "./Pattern2DToolbar";
import PatternSheet from "./PatternSheet";
import type { PickedSegment } from "@/types/outlineEdits";
import PatternToolPanels from "./PatternToolPanels";
import ZoomControls from "./ZoomControls";
import PieceSelectionBar from "./PieceSelectionBar"; import { pieceLabel } from "@/lib/pattern/pieceLabel";

type PatternCanvasProps = {
  /** The outline edge picked with the edit tool, shared with the Property Editor. */
  edge: { picked: PickedSegment | null; onPick: (edge: PickedSegment | null) => void };
  /** Pieces hidden or locked in the Object Browser. */
  flags?: PieceFlags;
  pattern: DraftedPattern;
  spec: GarmentSpec;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  /** Outline points dragged with the edit tool (null puts one back), points added, parts bent, and all of them put back. */
  points: {
    onMove: (piece: ClothPieceId, point: string, offset: Point | null) => void; onReset: () => void;
    onAdd: (piece: ClothPieceId, partKey: string, along: number) => void; onShape: (piece: ClothPieceId, partKey: string, shape: PartShape | null) => void;
  };
  /** Pieces drawn by hand: add one from a drawn outline (its id back), change or delete one. */
  drawn: { add: (shape: { start: Point; outline: OutlineSegment[] }, nameOf: (n: number) => string) => `free-${number}`; change: (id: `free-${number}`, change: FreePieceChange) => void; remove: (id: `free-${number}`) => void };
  /** Seams sewn by hand with the 2D sewing tools: add one, unpick one. */
  sewing: { add: (seam: Omit<Seam, "id" | "from">) => void; flip: (id: string) => void; remove: (id: string) => void; setType: (id: string, change: Pick<Seam, "kind" | "fold">) => void };
  /** The design's internal lines (B4), for the line tool, its panel and the sheet. */
  internalLines: InternalLineStudio;
  /** The design's graphics and logos on pieces (F4). */
  graphics: GraphicStudio;
  /** The seam picked with a sewing tool (the studio's selection). */
  seamPick: { selected: string | null; onPick: (id: string | null) => void; /** Sewing › Show sewing lines. */ isShown?: boolean };
  /** Pieces moved, turned or flipped on the sheet with the transform tool, and pieces scaled. */
  layout: { pieces: PieceLayout; onPlace: (piece: ClothPieceId, placement: PiecePlacement | null) => void; onScale: (piece: ClothPieceId, scale: number | null) => void };
  material: FabricId;
  svgRef: RefObject<SVGSVGElement | null>;
  message: ExportMessageKey | null;
  isHidden: boolean;
  /** Phones show one window at a time: the pattern only when it is picked alone. */
  isHiddenOnPhone?: boolean;
  /** Counts the asks to open the 2D tools from step 4 (D-103). `isReadOnly`: the Print step, which only prints (no 2D tools). */
  editRequest?: number; onEditing?: () => void; isReadOnly?: boolean;
  selectedPiece: ClothPieceId | null;
  onSelectPiece: (piece: ClothPieceId, isAdding?: boolean) => void;
  selectedPieces: ClothPieceId[];
  onPickPieces: (pieces: ClothPieceId[], isAdding: boolean) => void;
  view: {
    zoom: number;
    showDimensions: boolean;
    canZoomIn: boolean;
    canZoomOut: boolean;
    zoomIn: () => void;
    zoomOut: () => void;
    resetZoom: () => void;
    toggleDimensions: () => void;
  };
};

export default function PatternCanvas(props: PatternCanvasProps) {
  const { pattern, svgRef, message, isHidden, isHiddenOnPhone, view, selectedPiece, onSelectPiece } = props;
  const t = useDictionary();
  const { element: viewport, setElement: setViewport, width: viewportWidth } = useElementWidth<HTMLDivElement>();
  useScrollToPiece(viewport, selectedPiece);
  // As in CLO, a piece's shape is changed only with the edit tool: its outline points and hem handles show then.
  // «Эсгүүр засах» (D-102): the tools show while editing; choosing a tool (its shortcut too) opens them, «Болсон» folds them away.
  const [tool, pickTool] = useState<PatternTool>("select"), [isEditing, setIsEditing] = useState(false);
  const shownTool: PatternTool = props.isReadOnly ? "select" : tool; // the Print step only prints
  const setTool = (next: PatternTool) => { pickTool(next); if (next !== "select") { setIsEditing(true); props.onEditing?.(); } };
  // Step 4's «Эсгүүр засах» (D-103) opens step 3 with the tools showing: each new ask opens them once.
  const [seenEditRequest, setSeenEditRequest] = useState(props.editRequest ?? 0);
  if ((props.editRequest ?? 0) !== seenEditRequest) { setSeenEditRequest(props.editRequest ?? 0); setIsEditing(true); }
  const [showToolPanel, setShowToolPanel] = useState(true);
  const { picked: segment, onPick: setSegment } = props.edge;
  const drawTool = tool === "polygon" || tool === "rectangle" ? tool : null;
  const sewing = useSewingTool(tool === "sewSegment" ? "segment" : tool === "sewFree" ? "free" : null, pattern, props.sewing.add, { selected: props.seamPick.selected, select: props.seamPick.onPick });
  const hasMovedPoints = Boolean(props.spec.pointMoves || props.spec.outlineEdits);
  usePatternCommands({ tool, setTool, hasMovedPoints, resetPoints: props.points.onReset, view });
  useTurnedSeamCommand(props.spec, props.seamPick.selected, props.sewing.setType);
  useCutSewCommand(props.internalLines);
  // 100% = the whole pattern fits the panel width; zoom buttons scale from there.
  const sheetWidth = sheetBoxOf(pattern, props.layout.pieces).width;
  const fitScale = viewportWidth > 0 ? Math.min(CANVAS_PX_PER_CM, (viewportWidth - 48) / sheetWidth) : CANVAS_PX_PER_CM;
  const scale = fitScale * view.zoom;
  // A drawn shape becomes a new piece, selected at once (CLO's polygon and rectangle tools).
  const draw = useShapeDraw(drawTool, scale, (shape) => onSelectPiece(props.drawn.add(shape, (n) => fillTemplate(t.drawing.pieceName, { n: String(n) }))));

  return (
    <InternalLinesContext value={props.internalLines}><GraphicStudioContext value={props.graphics}>
    <section aria-label={t.studio.header.viewPattern} className={`relative min-h-[70vh] min-w-0 flex-1 flex-col max-md:min-h-0 lg:min-h-0 ${isHidden ? "hidden" : "flex"} ${isHiddenOnPhone ? "max-md:hidden" : ""}`}>
      {isEditing && !props.isReadOnly && <Pattern2DToolbar tool={tool} onTool={setTool} showDimensions={view.showDimensions} onToggleDimensions={view.toggleDimensions} onDone={() => { pickTool("select"); setIsEditing(false); }}
        showToolPanel={showToolPanel} onToggleToolPanel={() => setShowToolPanel(!showToolPanel)} hasMovedPoints={hasMovedPoints} onResetPoints={props.points.onReset} />}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <GraphicPanel />
      <FitNote pattern={pattern} material={props.material} />
      {showToolPanel && <PatternToolPanels tool={shownTool} pattern={pattern} spec={props.spec} selectedPiece={selectedPiece} segment={segment} layout={props.layout} points={props.points}
        drawn={props.drawn} seamTool={{ making: sewing.making, selected: sewing.selected, onFlip: props.sewing.flip, onType: props.sewing.setType, onUnpick: (id) => { props.sewing.remove(id); sewing.select(null); } }} sizing={{ isOpen: Boolean(draw.sizeAt), onPlace: draw.placeSized, onCancel: draw.closeSize }} />}
      <div ref={setViewport} className="dot-grid flex-1 overflow-auto">
        <div className="flex min-h-full w-max min-w-full items-center px-6 pt-16 pb-20">
          <PatternSheet pattern={pattern} spec={props.spec} layout={props.layout.pieces} tool={shownTool} scale={scale} showDimensions={view.showDimensions}
            svgRef={svgRef} selectedPiece={selectedPiece} selectedPieces={props.selectedPieces} onPickPieces={props.onPickPieces} onSelectPiece={onSelectPiece} onPlace={props.layout.onPlace}
            onPointMove={props.points.onMove} onAddPoint={props.points.onAdd} onShape={props.points.onShape} onMeasurement={props.onMeasurement} segment={{ picked: segment, onPick: setSegment }} draw={drawTool ? { tool: drawTool, ...draw } : null}
            sewing={tool === "sewSegment" || tool === "sewFree" ? { pending: sewing.pending, clicks: sewing.clicks, onPick: sewing.pick, selected: sewing.selected, onSelect: sewing.select } : null} showSeams={props.seamPick.isShown !== false} flags={props.flags} />
        </div>
      </div>
      {message && (
        <p
          aria-live="polite"
          className="absolute bottom-16 left-1/2 z-10 max-w-[90%] -translate-x-1/2 rounded-lg bg-accent px-4 py-2.5 text-center text-[12.5px] font-semibold text-accent-ink shadow-lg"
        >
          {t.studio.exportMessages[message]}
        </p>
      )}
      {(() => { const picked = pattern.pieces.find(({ id }) => id === selectedPiece); return <PieceSelectionBar frame={viewport?.parentElement ?? null} onPlace={props.layout.onPlace} isOff={Boolean(drawTool) || ["sewSegment", "sewFree", "internalLine"].includes(tool)}
        piece={picked ? { id: picked.id, label: pieceLabel(picked, t.pattern.pieces), placement: props.layout.pieces[picked.id], canPlace: !props.flags?.[picked.id]?.locked } : null} />; })()}
      {!isEditing && !props.isReadOnly && <EditPatternButton onEdit={() => setIsEditing(true)} />}
      <CanvasLegend />
      <ZoomControls zoom={view.zoom} canZoomIn={view.canZoomIn} canZoomOut={view.canZoomOut} onZoomIn={view.zoomIn} onZoomOut={view.zoomOut} onReset={view.resetZoom} />
      </div>
    </section>
    </GraphicStudioContext></InternalLinesContext>
  );
}
