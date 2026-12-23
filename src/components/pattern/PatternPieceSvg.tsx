import { allowanceLabelOf } from "@/lib/pattern/allowanceLabelOf";
import { labelLines } from "@/lib/pattern/labelLines";
import { cutLabelOf } from "@/lib/pattern/cutLabelOf";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { PatternPiece } from "@/types/pattern";
import DimensionLine from "./DimensionLine";
import FoldMarker from "./FoldMarker";
import GrainlineArrow from "./GrainlineArrow";
import NotchMark from "./NotchMark";
import PieceGuides from "./PieceGuides";
import PieceMarks from "./PieceMarks";

/** Between the lines of a piece's name (cm). */
const NAME_LINE_CM = 2.2;

type PatternPieceSvgProps = {
  piece: PatternPiece;
  showDimensions: boolean;
  labels: Dictionary["pattern"];
  isSelected?: boolean;
  /** `isAdding`: shift was held, to add the piece to the selection or take it away. */
  onSelect?: (isAdding: boolean) => void;
  /** Drawn on the piece's fill, under its lines (the studio's print, D-72), in the piece's own frame. */
  underlay?: React.ReactNode;
};

/** To a thousandth of a millimetre: the server and the browser differ in the last digits of a curve's sine, and the page must match. */
const steady = (cm: number) => Math.round(cm * 1e4) / 1e4;

export default function PatternPieceSvg({ piece, showDimensions, labels, isSelected = false, onSelect, underlay }: PatternPieceSvgProps) {
  const { origin, bounds, labelAt } = piece;
  // A narrow piece's name goes on more lines, so it stays on the piece and clear of the next one.
  const nameLines = labelLines(pieceLabel(piece, labels.pieces), (bounds.maxX - bounds.minX) * 0.92, 2), below = (nameLines.length - 1) * NAME_LINE_CM;
  const pieceHeight = bounds.maxY - bounds.minY;
  const interactive = onSelect
    ? {
        role: "button",
        tabIndex: 0,
        "aria-pressed": isSelected,
        "aria-label": pieceLabel(piece, labels.pieces),
        onClick: (event: React.MouseEvent) => onSelect(event.shiftKey),
        onKeyDown: (event: React.KeyboardEvent) => {
          if (event.key === "Enter" || event.key === " ") onSelect(event.shiftKey);
        },
        style: { cursor: "pointer", outline: "none" },
        className: "group/piece",
      }
    : {};

  return (
    <g transform={`translate(${steady(origin.x - bounds.minX)} ${steady(origin.y - bounds.minY)})`} data-piece={piece.id} {...interactive}>
      <path d={piece.cutPath} style={{ fill: "var(--piece-fill, #ffffff)" }} stroke="currentColor" strokeWidth={0.08} strokeLinejoin="round" />
      {underlay}
      {onSelect && !isSelected && (
        // Hover: which piece the pointer is on (UI only, stripped from exports).
        <path data-ui="true" d={piece.cutPath} className="opacity-0 transition-opacity group-hover/piece:opacity-100" style={{ fill: "var(--ink)", fillOpacity: 0.06, stroke: "var(--accent)", pointerEvents: "none" }} strokeWidth={0.2} strokeLinejoin="round" />
      )}
      {isSelected && (
        // UI-only highlight; stripped from SVG/PDF exports (data-ui).
        <path data-ui="true" d={piece.cutPath} style={{ fill: "var(--accent)", fillOpacity: 0.16, stroke: "var(--accent)" }} strokeWidth={0.35} strokeLinejoin="round" />
      )}
      <path d={piece.seamPath} fill="none" style={{ stroke: "var(--seam, #64748b)" }} strokeWidth={0.05} strokeDasharray="0.4 0.25" />
      {piece.guides && <PieceGuides guides={piece.guides} labels={labels} />}
      {piece.marks && <PieceMarks marks={piece.marks} labels={labels.marks} />}
      {piece.notches.map((notch, index) => (
        <NotchMark key={index} notch={notch} length={piece.allowance} />
      ))}
      <GrainlineArrow from={piece.grainline.from} to={piece.grainline.to} label={labels.grainline} />
      {piece.cut === "fold" && (
        <FoldMarker top={bounds.minY + pieceHeight * 0.3} bottom={bounds.minY + pieceHeight * 0.7} label={labels.placeOnFold} />
      )}

      <g fill="currentColor" textAnchor="middle">
        <text x={labelAt.x} y={labelAt.y} fontSize={2} fontWeight={700} letterSpacing={0.08}>
          {nameLines.map((line, k) => <tspan key={k} x={labelAt.x} dy={k === 0 ? 0 : NAME_LINE_CM}>{line}</tspan>)}
        </text>
        <text x={labelAt.x} y={labelAt.y + below + 1.5} fontSize={0.95} fontWeight={600}>
          {cutLabelOf(piece, labels.cut)}
        </text>
        <text x={labelAt.x} y={labelAt.y + below + 2.6} fontSize={0.7} opacity={0.75}>
          {allowanceLabelOf(piece, labels)}
        </text>
      </g>

      {showDimensions &&
        piece.dimensions.map((dimension) => (
          <DimensionLine
            key={dimension.kind}
            dimension={dimension}
            label={fillTemplate(labels.dims[dimension.kind], { value: dimension.value.toFixed(1), unit: labels.units.cm })}
          />
        ))}
    </g>
  );
}
