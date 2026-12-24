import { paperPiecesOf } from "@/lib/colourParts/paperPiecesOf";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ComponentProps, RefObject } from "react";
import { CANVAS_GAP_CM } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DraftedPattern, GarmentSpec, MeasurementKey, PieceLayout, PiecePlacement, Point } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import type { PartShape } from "@/types/outlineEdits";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { segmentName } from "../_features/segmentName";
import CurveHandles from "./CurveHandles";
import { sheetBoxOf } from "../_features/sheetBoxOf";
import DrawLayer from "./DrawLayer";
import HemHandles from "./HemHandles";
import type { PatternTool } from "./Pattern2DToolbar";
import PieceTurnHandle from "./PieceTurnHandle";
import PlacedPiece from "./PlacedPiece";
import PointHandles from "./PointHandles";
import SegmentHandles from "./SegmentHandles";
import type { PickedSegment } from "@/types/outlineEdits";
import ScaleBar from "./ScaleBar";
import SheetGrid from "./SheetGrid";
import MarqueeLayer from "./MarqueeLayer";
import SewingLayer from "./SewingLayer";
import GraphicsLayer from "./GraphicsLayer";
import PiecePrintFill from "./PiecePrintFill"; import PrintMarksLayer from "./PrintMarksLayer"; import { usePrintLayout } from "../_features/usePrintLayout";
import InternalLinesLayer from "./InternalLinesLayer";
import { useStudioSettings } from "../_features/useStudioSettings";
import type { PieceFlags } from "@/types/pieceFlags";
import { withoutFlagged } from "../_features/withoutFlagged";
import { linkedPieceIds } from "../_features/linkedPieceIds";
import { linkedSeams } from "@/lib/sewing/linkedSeams";

/** Free sheet (cm) added right of and below the pieces while a drawing tool is in use. */
const DRAW_ROOM_CM = 80;

type PatternSheetProps = {
  pattern: DraftedPattern;
  spec: GarmentSpec;
  layout: PieceLayout;
  tool: PatternTool;
  /** Canvas pixels per cm. */
  scale: number;
  showDimensions: boolean;
  svgRef: RefObject<SVGSVGElement | null>;
  selectedPiece: ClothPieceId | null;
  onSelectPiece: (piece: ClothPieceId, isAdding?: boolean) => void;
  /** Every piece selected (shift-click); `selectedPiece` is the last of them. */
  selectedPieces: ClothPieceId[];
  /** Pieces picked with a box or lasso on the empty sheet (none: a click there clears the selection). */
  onPickPieces: (pieces: ClothPieceId[], isAdding: boolean) => void;
  onPlace: (piece: ClothPieceId, placement: PiecePlacement | null) => void;
  onPointMove: (piece: ClothPieceId, point: string, offset: Point | null) => void;
  onAddPoint: (piece: ClothPieceId, partKey: string, along: number) => void;
  onShape: (piece: ClothPieceId, partKey: string, shape: PartShape | null) => void;
  onMeasurement: (key: MeasurementKey, value: number) => void;
  /** The outline edge picked with the edit tool. */
  segment: { picked: PickedSegment | null; onPick: (picked: PickedSegment) => void };
  /** A drawing tool in use and what is drawn so far (`useShapeDraw`); none for the other tools. */
  draw: (Omit<ComponentProps<typeof DrawLayer>, "sheet" | "scale">) | null;
  /** Pieces hidden (not drawn) or locked (no edit, transform or turn handles), from the Object Browser. */
  flags?: PieceFlags;
  /** The sewing tool in use and what is clicked so far (`useSewingTool`); none for the other tools, which only show the seams. */
  sewing: ComponentProps<typeof SewingLayer>["tool"];
  /** Sewing › Show sewing lines: off hides the seams unless a sewing tool is on. */ showSeams?: boolean;
};

/**
 * The pattern sheet in the 2D window: every piece where the layout and the user put it, with the tool's handles on top (the
 * edit tool's edges, points and hems, the transform tool's turn knob). The sheet grows to take in pieces moved off it.
 */
export default function PatternSheet(props: PatternSheetProps) {
  const { spec, layout, tool, scale, showDimensions, svgRef, selectedPiece, onSelectPiece, onPlace, onPointMove, onMeasurement, segment, flags } = props;
  const pattern = withoutFlagged(props.pattern, flags, "hidden"), editable = withoutFlagged(pattern, flags, "locked");
  // A linked mirror (B7) follows its source: its outline is edited on the source, so the edit tool leaves it alone.
  const linked = linkedPieceIds(spec.freePieces), mirrors = new Set<string>(spec.freePieces?.filter(({ mirror }) => mirror).map(({ id }) => id));
  const outlined = { ...editable, pieces: editable.pieces.filter(({ id }) => !mirrors.has(id)) };
  const picked = tool === "edit" ? outlined.pieces.find((piece) => piece.id === segment.picked?.piece) : undefined;
  const t = useDictionary(), settings = useStudioSettings(), prints = usePrintLayout();
  const drafted = sheetBoxOf(pattern, layout);
  // While drawing, the sheet gets room beside and below the pieces to draw new ones in.
  const box = props.draw ? { ...drafted, width: drafted.width + DRAW_ROOM_CM, height: drafted.height + DRAW_ROOM_CM } : drafted;
  // A 3D part selected shows the pieces it is cut from (a deel's back: its body quarter, D-80, D-97).
  const onPaper = paperPiecesOf(props.selectedPieces, new Set(pattern.pieces.map(({ id }) => id)));
  const selected = tool === "transform" ? editable.pieces.find((piece) => piece.id === selectedPiece) : undefined;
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
      {settings.grid && <SheetGrid box={box} inches={settings.units === "in"} />}
      {(tool === "select" || tool === "transform") && <MarqueeLayer box={box} scale={scale} onPick={props.onPickPieces} />}
      {pattern.pieces.map((piece) => (
        <PlacedPiece
          key={piece.id}
          piece={piece}
          placement={layout[piece.id]}
          isMovable={tool === "transform" && !flags?.[piece.id]?.locked}
          scale={scale}
          showDimensions={showDimensions}
          isSelected={onPaper.has(piece.id)}
          isLinked={linked.has(piece.id)}
          onSelect={(isAdding) => onSelectPiece(piece.id, isAdding)}
          onPlace={(next) => onPlace(piece.id, next)} underlay={prints && <PiecePrintFill piece={piece} layout={prints} />}
        />
      ))}
      {tool === "edit" && (
        <SegmentHandles pattern={outlined} layout={layout} spec={spec} scale={scale} picked={segment.picked} onPick={segment.onPick} onPointMove={onPointMove} onAddPoint={props.onAddPoint} />
      )}
      {picked && segment.picked && (
        <CurveHandles piece={picked} index={segment.picked.index} scale={scale} placement={layout[picked.id]} onShape={(key, shape) => props.onShape(picked.id, key, shape)}
          edge={segmentName(outlineSegments(picked).map((at) => at.segment), segment.picked.index, t.segments)} />
      )}
      {tool === "edit" && <PointHandles pattern={outlined} layout={layout} spec={spec} scale={scale} onPointMove={onPointMove} selected={props.selectedPiece} />}
      {tool === "edit" && <HemHandles pattern={outlined} layout={layout} spec={spec} scale={scale} onMeasurement={onMeasurement} />}
      {selected && (
        <PieceTurnHandle
          piece={selected}
          placement={layout[selected.id]}
          scale={scale}
          label={fillTemplate(t.toolbar.turnPiece, { piece: pieceLabel(selected, t.pattern.pieces) })}
          onPlace={(next) => onPlace(selected.id, next)}
        />
      )}
      {prints && <PrintMarksLayer pattern={pattern} layout={layout} prints={prints} />}
      <GraphicsLayer pattern={pattern} layout={layout} scale={scale} />
      <InternalLinesLayer pattern={tool === "internalLine" ? editable : pattern} layout={layout} scale={scale} isActive={tool === "internalLine"} />
      <SewingLayer pattern={pattern} layout={layout} scale={scale} seams={props.showSeams === false && !props.sewing ? [] : linkedSeams(spec.seams?.added ?? [], spec.freePieces ?? [], props.pattern)} tool={props.sewing} />
      {props.draw && <DrawLayer {...props.draw} sheet={box} scale={scale} />}
      <ScaleBar x={CANVAS_GAP_CM} y={pattern.height - 2.5} />
    </svg>
  );
}
