import type { RefObject } from "react";
import { CANVAS_GAP_CM } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DraftedPattern, GarmentSpec, MeasurementKey, PieceId, PieceLayout, PiecePlacement, Point } from "@/types/pattern";
import type { PartShape } from "@/types/outlineEdits";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { segmentName } from "../_features/segmentName";
import CurveHandles from "./CurveHandles";
import { sheetBoxOf } from "../_features/sheetBoxOf";
import HemHandles from "./HemHandles";
import type { PatternTool } from "./Pattern2DToolbar";
import PieceTurnHandle from "./PieceTurnHandle";
import PlacedPiece from "./PlacedPiece";
import PointHandles from "./PointHandles";
import SegmentHandles from "./SegmentHandles";
import type { PickedSegment } from "./SegmentHandles";
import ScaleBar from "./ScaleBar";

type PatternSheetProps = {
  pattern: DraftedPattern;
  spec: GarmentSpec;
  layout: PieceLayout;
  tool: PatternTool;
  /** Canvas pixels per cm. */
  scale: number;
  showDimensions: boolean;
  svgRef: RefObject<SVGSVGElement | null>;
  selectedPiece: PieceId | null;
  onSelectPiece: (piece: PieceId) => void;
  onPlace: (piece: PieceId, placement: PiecePlacement | null) => void;
  onPointMove: (piece: PieceId, point: string, offset: Point | null) => void;
  onAddPoint: (piece: PieceId, partKey: string, along: number) => void;
  onShape: (piece: PieceId, partKey: string, shape: PartShape | null) => void;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  /** The outline edge picked with the edit tool. */
  segment: { picked: PickedSegment | null; onPick: (picked: PickedSegment) => void };
};

/**
 * The pattern sheet in the 2D window: every piece where the layout and the user put it, with the tool's handles on top (the
 * edit tool's edges, points and hems, the transform tool's turn knob). The sheet grows to take in pieces moved off it.
 */
export default function PatternSheet(props: PatternSheetProps) {
  const { pattern, spec, layout, tool, scale, showDimensions, svgRef, selectedPiece, onSelectPiece, onPlace, onPointMove, onMeasurement, segment } = props;
  const picked = tool === "edit" ? pattern.pieces.find((piece) => piece.id === segment.picked?.piece) : undefined;
  const t = useDictionary();
  const box = sheetBoxOf(pattern, layout);
  const selected = tool === "transform" ? pattern.pieces.find((piece) => piece.id === selectedPiece) : undefined;
  return (
    <svg
      ref={svgRef}
      viewBox={`${box.minX} ${box.minY} ${box.width} ${box.height}`}
      width={box.width * scale}
      height={box.height * scale}
      role="img"
      aria-label={t.studio.a11y.patternPieces}
      className="mx-auto shrink-0 text-[color:var(--piece-stroke)]"
    >
      {pattern.pieces.map((piece) => (
        <PlacedPiece
          key={piece.id}
          piece={piece}
          placement={layout[piece.id]}
          isMovable={tool === "transform"}
          scale={scale}
          showDimensions={showDimensions}
          isSelected={piece.id === selectedPiece}
          onSelect={() => onSelectPiece(piece.id)}
          onPlace={(next) => onPlace(piece.id, next)}
        />
      ))}
      {tool === "edit" && (
        <SegmentHandles pattern={pattern} layout={layout} spec={spec} scale={scale} picked={segment.picked} onPick={segment.onPick} onPointMove={onPointMove} onAddPoint={props.onAddPoint} />
      )}
      {picked && segment.picked && (
        <CurveHandles piece={picked} index={segment.picked.index} scale={scale} placement={layout[picked.id]} onShape={(key, shape) => props.onShape(picked.id, key, shape)}
          edge={segmentName(outlineSegments(picked).map((at) => at.segment), segment.picked.index, t.segments)} />
      )}
      {tool === "edit" && <PointHandles pattern={pattern} layout={layout} spec={spec} scale={scale} onPointMove={onPointMove} />}
      {tool === "edit" && <HemHandles pattern={pattern} layout={layout} spec={spec} scale={scale} onMeasurement={onMeasurement} />}
      {selected && (
        <PieceTurnHandle
          piece={selected}
          placement={layout[selected.id]}
          scale={scale}
          label={fillTemplate(t.toolbar.turnPiece, { piece: t.pattern.pieces[selected.id] })}
          onPlace={(next) => onPlace(selected.id, next)}
        />
      )}
      <ScaleBar x={CANVAS_GAP_CM} y={pattern.height - 2.5} />
    </svg>
  );
}
