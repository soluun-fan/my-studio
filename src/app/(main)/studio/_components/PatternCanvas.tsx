import { useState } from "react";
import type { RefObject } from "react";
import { CANVAS_PX_PER_CM } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DraftedPattern, GarmentSpec, MeasurementKey, PieceId, PieceLayout, PiecePlacement, Point } from "@/types/pattern";
import { sheetBoxOf } from "../_features/sheetBoxOf";
import type { ExportMessageKey } from "../_features/usePatternExport";
import { useElementWidth } from "../_features/useElementWidth";
import { useScrollToPiece } from "../_features/useScrollToPiece";
import { usePatternCommands } from "../_features/usePatternCommands";
import CanvasLegend from "./CanvasLegend";
import type { FabricId } from "@/types/fabric";
import FitNote from "./FitNote";
import Pattern2DToolbar from "./Pattern2DToolbar";
import type { PatternTool } from "./Pattern2DToolbar";
import PatternSheet from "./PatternSheet";
import type { PickedSegment } from "./SegmentHandles";
import SegmentPanel from "./SegmentPanel";
import TransformPanel from "./TransformPanel";
import ZoomControls from "./ZoomControls";

type PatternCanvasProps = {
  pattern: DraftedPattern;
  spec: GarmentSpec;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  /** Outline points dragged with the edit tool (null puts one back), and all of them put back. */
  points: { onMove: (piece: PieceId, point: string, offset: Point | null) => void; onReset: () => void };
  /** Pieces moved, turned or flipped on the sheet with the transform tool, and pieces scaled. */
  layout: { pieces: PieceLayout; onPlace: (piece: PieceId, placement: PiecePlacement | null) => void; onScale: (piece: PieceId, scale: number | null) => void };
  material: FabricId;
  svgRef: RefObject<SVGSVGElement | null>;
  message: ExportMessageKey | null;
  isHidden: boolean;
  /** Phones show one window at a time: the pattern only when it is picked alone. */
  isHiddenOnPhone?: boolean;
  selectedPiece: PieceId | null;
  onSelectPiece: (piece: PieceId) => void;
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
  const [tool, setTool] = useState<PatternTool>("select");
  const [segment, setSegment] = useState<PickedSegment | null>(null);
  const segmentPiece = pattern.pieces.find((piece) => piece.id === segment?.piece);
  usePatternCommands({ tool, setTool, hasMovedPoints: Boolean(props.spec.pointMoves), resetPoints: props.points.onReset, view });
  // 100% = the whole pattern fits the panel width; zoom buttons scale from there.
  const sheetWidth = sheetBoxOf(pattern, props.layout.pieces).width;
  const fitScale = viewportWidth > 0 ? Math.min(CANVAS_PX_PER_CM, (viewportWidth - 48) / sheetWidth) : CANVAS_PX_PER_CM;
  const scale = fitScale * view.zoom;

  return (
    <section aria-label={t.studio.header.viewPattern} className={`relative min-h-[70vh] min-w-0 flex-1 flex-col max-md:min-h-0 lg:min-h-0 ${isHidden ? "hidden" : "flex"} ${isHiddenOnPhone ? "max-md:hidden" : ""}`}>
      <Pattern2DToolbar tool={tool} onTool={setTool} showDimensions={view.showDimensions} onToggleDimensions={view.toggleDimensions}
        hasMovedPoints={Boolean(props.spec.pointMoves)} onResetPoints={props.points.onReset} />
      <div className="relative flex min-h-0 flex-1 flex-col">
      <FitNote pattern={pattern} material={props.material} />
      {tool === "transform" && (
        <TransformPanel piece={selectedPiece} placement={selectedPiece ? props.layout.pieces[selectedPiece] : undefined}
          pieceScale={selectedPiece ? props.spec.pieceScales?.[selectedPiece] ?? 1 : 1}
          onPlace={(next) => selectedPiece && props.layout.onPlace(selectedPiece, next)}
          onScale={(next) => selectedPiece && props.layout.onScale(selectedPiece, next)} />
      )}
      {tool === "edit" && (
        <SegmentPanel key={segment ? `${segment.piece}/${segment.index}` : "none"} piece={segmentPiece} index={segment?.index ?? 0}
          offsets={segment ? props.spec.pointMoves?.[segment.piece] : undefined}
          onPointMove={(point, offset) => segment && props.points.onMove(segment.piece, point, offset)} />
      )}
      <div ref={setViewport} className="dot-grid flex-1 overflow-auto">
        <div className="flex min-h-full w-max min-w-full items-center px-6 pt-16 pb-20">
          <PatternSheet pattern={pattern} spec={props.spec} layout={props.layout.pieces} tool={tool} scale={scale} showDimensions={view.showDimensions}
            svgRef={svgRef} selectedPiece={selectedPiece} onSelectPiece={onSelectPiece} onPlace={props.layout.onPlace}
            onPointMove={props.points.onMove} onMeasurement={props.onMeasurement} segment={{ picked: segment, onPick: setSegment }} />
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
      <CanvasLegend />
      <ZoomControls
        zoom={view.zoom}
        canZoomIn={view.canZoomIn}
        canZoomOut={view.canZoomOut}
        onZoomIn={view.zoomIn}
        onZoomOut={view.zoomOut}
        onReset={view.resetZoom}
      />
      </div>
    </section>
  );
}
