import type { PatternPiece, PiecePlacement, Point } from "@/types/pattern";
import { placementTransform } from "../_features/placementTransform";
import { usePointDrag } from "../_features/usePointDrag";
import { lengthValue } from "../_features/lengthValue";
import { useStudioSettings } from "../_features/useStudioSettings";

type PointHandleProps = {
  piece: PatternPiece;
  /** Where the point is now (the piece's own cm). */
  at: Point;
  /** How far it is from where the draft puts it (cm). */
  offset: Point;
  isMoved: boolean;
  /** Canvas pixels per cm, so the handle keeps one size on screen at any zoom. */
  scale: number;
  label: string;
  /** The lengths of the edges meeting here, shown while it is dragged. */
  lengths?: string;
  /** Where the piece was moved, turned or flipped on the sheet: the handle goes with it. */
  placement?: PiecePlacement;
  onMove: (next: Point | null) => void;
};

/** Pixels on screen: the square's half side, and the reading's text size. */
const HALF_PX = 4.5, TEXT_PX = 11;

/**
 * A square grip on a corner of a piece's outline, as CLO's Edit Pattern points: drag it and the outline follows, the pattern
 * redraws and the 3D cloth re-drapes. Moved points are filled. UI only: `data-ui` keeps it out of saved SVG and print.
 */
export default function PointHandle({ piece, at, offset, isMoved, scale, label, lengths, onMove, placement }: PointHandleProps) {
  const { isDragging, handlers } = usePointDrag(offset, scale, onMove, placement);
  const { origin, bounds } = piece;
  const half = HALF_PX / scale, text = TEXT_PX / scale;
  const { units } = useStudioSettings(), signed = (cm: number) => `${cm >= 0 ? "+" : ""}${lengthValue(cm, units)}`;
  const reading = `${signed(offset.x)}, ${signed(offset.y)}`;
  return (
    <g data-ui="true" transform={placementTransform(piece, placement)}>
    <g transform={`translate(${origin.x - bounds.minX + at.x} ${origin.y - bounds.minY + at.y})`}>
      <g role="button" tabIndex={0} aria-label={label} style={{ cursor: "move", touchAction: "none", outline: "none" }} className="group" {...handlers}>
        <title>{label}</title>
        <rect x={-half * 1.8} y={-half * 1.8} width={half * 3.6} height={half * 3.6} fill="transparent" />
        <rect
          x={-half} y={-half} width={half * 2} height={half * 2}
          style={{ fill: isMoved || isDragging ? "var(--accent)" : "var(--surface)", stroke: "var(--accent-strong)" }}
          strokeWidth={half * 0.35}
          className="group-hover:[fill:var(--accent)] group-focus-visible:[stroke:var(--ink)]"
        />
      </g>
      {isDragging && (
        <text y={-half * 3} textAnchor="middle" fontSize={text} fontWeight={600} style={{ fill: "var(--ink)", paintOrder: "stroke", stroke: "var(--surface)" }} strokeWidth={text * 0.3}>
          {reading}
          {lengths && <tspan x={0} dy={-text * 1.2}>{lengths}</tspan>}
        </text>
      )}
    </g>
    </g>
  );
}
