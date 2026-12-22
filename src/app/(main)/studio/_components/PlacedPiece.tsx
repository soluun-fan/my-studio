import PatternPieceSvg from "@/components/pattern/PatternPieceSvg";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PatternPiece, PiecePlacement } from "@/types/pattern";
import { placementTransform } from "../_features/placementTransform";
import { usePieceDrag } from "../_features/usePieceDrag";

type PlacedPieceProps = {
  piece: PatternPiece;
  placement: PiecePlacement | undefined;
  /** With the transform tool a piece drags across the sheet. */
  isMovable: boolean;
  scale: number;
  showDimensions: boolean;
  isSelected: boolean;
  /** One of a linked pair (B7, symmetric pattern): outlined blue. */
  isLinked?: boolean;
  onSelect: (isAdding: boolean) => void;
  onPlace: (next: PiecePlacement) => void;
  /** The cloth's print on the piece (D-72), under its lines. */
  underlay?: React.ReactNode;
};

/** One pattern piece where it was moved, turned and flipped on the sheet; with the transform tool, dragging it moves it. */
export default function PlacedPiece({ piece, placement, isMovable, scale, showDimensions, isSelected, isLinked, onSelect, onPlace, underlay }: PlacedPieceProps) {
  const t = useDictionary();
  // Pressing to drag selects the piece alone; shift-clicks are left to the click, which adds or takes away.
  const drag = usePieceDrag(placement, scale, (isAdding) => !isAdding && onSelect(false), onPlace);
  return (
    <g transform={placementTransform(piece, placement)} style={isMovable ? { cursor: "move", touchAction: "none" } : undefined} {...(isMovable ? drag : {})}>
      <PatternPieceSvg piece={piece} showDimensions={showDimensions} labels={t.pattern} isSelected={isSelected} onSelect={onSelect} underlay={underlay} />
      {isLinked && <path data-ui="true" d={piece.cutPath} fill="none" style={{ stroke: "var(--linked)", pointerEvents: "none" }} strokeWidth={0.25} strokeLinejoin="round" />}
    </g>
  );
}
