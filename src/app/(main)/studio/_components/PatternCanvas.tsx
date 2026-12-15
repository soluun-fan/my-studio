import { useState } from "react";
import type { RefObject } from "react";
import { CANVAS_GAP_CM, CANVAS_PX_PER_CM } from "@/lib/constants";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DraftedPattern, GarmentSpec, MeasurementKey, PieceId, Point } from "@/types/pattern";
import type { ExportMessageKey } from "../_features/usePatternExport";
import { useElementWidth } from "../_features/useElementWidth";
import { useScrollToPiece } from "../_features/useScrollToPiece";
import { usePatternCommands } from "../_features/usePatternCommands";
import CanvasLegend from "./CanvasLegend";
import type { FabricId } from "@/types/fabric";
import FitNote from "./FitNote";
import HemHandles from "./HemHandles";
import Pattern2DToolbar from "./Pattern2DToolbar";
import PointHandles from "./PointHandles";
import type { PatternTool } from "./Pattern2DToolbar";
import PatternPieceSvg from "@/components/pattern/PatternPieceSvg";
import ScaleBar from "./ScaleBar";
import ZoomControls from "./ZoomControls";

type PatternCanvasProps = {
  pattern: DraftedPattern;
  spec: GarmentSpec;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  /** Outline points dragged with the edit tool (null puts one back), and all of them put back. */
  points: { onMove: (piece: PieceId, point: string, offset: Point | null) => void; onReset: () => void };
  material: FabricId;
  svgRef: RefObject<SVGSVGElement | null>;
  message: ExportMessageKey | null;
  isHidden: boolean;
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
  const { pattern, svgRef, message, isHidden, view, selectedPiece, onSelectPiece } = props;
  const t = useDictionary();
  const { element: viewport, setElement: setViewport, width: viewportWidth } = useElementWidth<HTMLDivElement>();
  useScrollToPiece(viewport, selectedPiece);
  // As in CLO, a piece's shape is changed only with the edit tool: its outline points and hem handles show then.
  const [tool, setTool] = useState<PatternTool>("select");
  usePatternCommands({ tool, setTool, hasMovedPoints: Boolean(props.spec.pointMoves), resetPoints: props.points.onReset, view });
  // 100% = the whole pattern fits the panel width; zoom buttons scale from there.
  const fitScale = viewportWidth > 0 ? Math.min(CANVAS_PX_PER_CM, (viewportWidth - 48) / pattern.width) : CANVAS_PX_PER_CM;
  const scale = fitScale * view.zoom;

  return (
    <section aria-label={t.studio.header.viewPattern} className={`relative min-h-[70vh] min-w-0 flex-1 flex-col lg:min-h-0 ${isHidden ? "hidden" : "flex"}`}>
      <Pattern2DToolbar tool={tool} onTool={setTool} showDimensions={view.showDimensions} onToggleDimensions={view.toggleDimensions}
        hasMovedPoints={Boolean(props.spec.pointMoves)} onResetPoints={props.points.onReset} />
      <div className="relative flex min-h-0 flex-1 flex-col">
      <FitNote pattern={pattern} material={props.material} />
      <div ref={setViewport} className="dot-grid flex-1 overflow-auto">
        <div className="flex min-h-full w-max min-w-full items-center px-6 pt-16 pb-20">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${pattern.width} ${pattern.height}`}
            width={pattern.width * scale}
            height={pattern.height * scale}
            role="img"
            aria-label={t.studio.a11y.patternPieces}
            className="mx-auto shrink-0 text-[color:var(--piece-stroke)]"
          >
            {pattern.pieces.map((piece) => (
              <PatternPieceSvg
                key={piece.id}
                piece={piece}
                showDimensions={view.showDimensions}
                labels={t.pattern}
                isSelected={piece.id === selectedPiece}
                onSelect={() => onSelectPiece(piece.id)}
              />
            ))}
            {tool === "edit" && <PointHandles pattern={pattern} pointMoves={props.spec.pointMoves} scale={scale} onPointMove={props.points.onMove} />}
            {tool === "edit" && <HemHandles pattern={pattern} spec={props.spec} scale={scale} onMeasurement={props.onMeasurement} />}
            <ScaleBar x={CANVAS_GAP_CM} y={pattern.height - 2.5} />
          </svg>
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
