import { useDictionary } from "@/lib/i18n/useDictionary";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId } from "@/types/freePiece";
import type { Seam } from "@/types/sewing";
import type { PartShape } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec, PieceLayout, PiecePlacement, Point } from "@/types/pattern";
import type { FreePieceChange } from "../_features/useFreePieces";
import { pieceOffsetsOf } from "../_features/pieceOffsetsOf";
import FreePiecePanel from "./FreePiecePanel";
import type { PatternTool } from "./Pattern2DToolbar";
import type { PickedSegment } from "@/types/outlineEdits";
import SegmentPanel from "./SegmentPanel";
import SeamToolPanel from "./SeamToolPanel";
import ShapeSizePanel from "./ShapeSizePanel";
import TransformPanel from "./TransformPanel";
import TopstitchPanel from "./TopstitchPanel";
import ButtonPanel from "./ButtonPanel";
import InternalLinePanel from "./InternalLinePanel";

type PatternToolPanelsProps = {
  tool: PatternTool; pattern: DraftedPattern; spec: GarmentSpec; selectedPiece: ClothPieceId | null; segment: PickedSegment | null;
  layout: { pieces: PieceLayout; onPlace: (piece: ClothPieceId, placement: PiecePlacement | null) => void; onScale: (piece: ClothPieceId, scale: number | null) => void };
  points: {
    onMove: (piece: ClothPieceId, point: string, offset: Point | null) => void;
    onAdd: (piece: ClothPieceId, partKey: string, along: number) => void; onShape: (piece: ClothPieceId, partKey: string, shape: PartShape | null) => void;
  };
  /** Rectangle or ellipse clicked once: the size to type, then place or cancel. */
  sizing: { isOpen: boolean; onPlace: (width: number, height: number) => void; onCancel: () => void };
  drawn: { change: (id: `free-${number}`, change: FreePieceChange) => void; remove: (id: `free-${number}`) => void };
  /** The seam picked with a sewing tool (C3), to flip or unpick. */
  seamTool: { making: { side: number; edges: number } | null; selected: string | null; onFlip: (id: string) => void; onType: (id: string, change: Pick<Seam, "kind" | "fold">) => void; onUnpick: (id: string) => void };
};

const hintBox = "absolute top-3 left-3 z-10 w-64 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur";

/** The panel at the 2D window's top left for the tool in use: transform numbers, the picked edge, a shape's size, a drawn piece. */
export default function PatternToolPanels({ tool, pattern, spec, selectedPiece, segment, layout, points, sizing, drawn, seamTool }: PatternToolPanelsProps) {
  const t = useDictionary();
  const selected = pattern.pieces.find((piece) => piece.id === selectedPiece);
  const free = spec.freePieces?.find(({ id }) => id === selectedPiece);
  if (tool === "transform") {
    return (
      <TransformPanel piece={selectedPiece} label={selected ? pieceLabel(selected, t.pattern.pieces) : ""} placement={selectedPiece ? layout.pieces[selectedPiece] : undefined}
        pieceScale={selectedPiece ? spec.pieceScales?.[selectedPiece] ?? 1 : 1}
        onPlace={(next) => selectedPiece && layout.onPlace(selectedPiece, next)} onScale={(next) => selectedPiece && layout.onScale(selectedPiece, next)} />
    );
  }
  if (tool === "edit") {
    return (
      <SegmentPanel key={segment ? `${segment.piece}/${segment.index}` : "none"} piece={pattern.pieces.find((piece) => piece.id === segment?.piece)} index={segment?.index ?? 0}
        offsets={segment ? pieceOffsetsOf(spec, segment.piece) : undefined} shapes={segment ? spec.outlineEdits?.[segment.piece]?.shapes : undefined}
        onPointMove={(point, offset) => segment && points.onMove(segment.piece, point, offset)}
        onAddPoint={(key, along) => segment && points.onAdd(segment.piece, key, along)}
        onShape={(key, shape) => segment && points.onShape(segment.piece, key, shape)} />
    );
  }
  if (tool === "rectangle" || tool === "ellipse") {
    if (sizing.isOpen) return <ShapeSizePanel shape={tool} onPlace={sizing.onPlace} onCancel={sizing.onCancel} />;
    return <p className={hintBox}>{t.drawing.hint[tool]}</p>;
  }
  if (tool === "sewSegment" || tool === "sewFree") return <SeamToolPanel mode={tool === "sewSegment" ? "segment" : "free"} seams={spec.seams?.added ?? []} {...seamTool} />;
  if (tool === "topstitch") return <TopstitchPanel />;
  if (tool === "button") return <ButtonPanel />;
  if (tool === "internalLine") return <InternalLinePanel />;
  if (tool === "polygon") return <p className={hintBox}>{t.drawing.hint.polygon}</p>;
  if (!free || !selectedPiece || !isFreePieceId(selectedPiece)) return null;
  return (
    <FreePiecePanel key={free.id} piece={free} onChange={(change) => drawn.change(free.id, change)}
      onDelete={() => { drawn.remove(free.id); layout.onPlace(free.id, null); }} />
  );
}
