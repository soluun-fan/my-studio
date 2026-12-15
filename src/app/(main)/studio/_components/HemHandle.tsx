import type { PatternPiece, PiecePlacement, Point } from "@/types/pattern";
import { placementTransform } from "../_features/placementTransform";
import { useHemDrag } from "../_features/useHemDrag";

type HemHandleProps = {
  piece: PatternPiece;
  at: Point;
  value: number;
  min: number;
  max: number;
  /** Canvas pixels per cm, so the handle keeps one size on screen at any zoom. */
  scale: number;
  name: string;
  unit: string;
  label: string;
  /** Where the piece was moved, turned or flipped on the sheet: the handle goes with it. */
  placement?: PiecePlacement;
  onChange: (next: number) => void;
};

/** Pixels on screen: handle radius, and the reading's text size. */
const RADIUS_PX = 9, TEXT_PX = 12;

/**
 * A grip at the middle of a piece's hem: drag it down or up and the measurement it stands for changes, the pattern redraws and
 * the live 3D cloth follows (as dragging a pattern edge does in CLO). UI only: `data-ui` keeps it out of saved SVG and print.
 */
export default function HemHandle({ piece, at, value, min, max, scale, name, unit, label, onChange, placement }: HemHandleProps) {
  const { isDragging, handlers } = useHemDrag(value, min, max, scale, onChange, placement);
  const { origin, bounds } = piece;
  const r = RADIUS_PX / scale, text = TEXT_PX / scale, arrow = r * 0.45;
  return (
    <g data-ui="true" transform={placementTransform(piece, placement)}>
    <g transform={`translate(${origin.x - bounds.minX + at.x} ${origin.y - bounds.minY + at.y})`}>
      <g
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${name} ${value} ${unit}`}
        aria-orientation="vertical"
        style={{ cursor: "ns-resize", touchAction: "none", outline: "none" }}
        className="group"
        {...handlers}
      >
        <title>{label}</title>
        <circle r={r * 2} fill="transparent" />
        <circle r={r} style={{ fill: "var(--accent)", stroke: "var(--surface)" }} strokeWidth={r * 0.25} className="group-focus-visible:[stroke:var(--ink)]" />
        <path d={`M ${-arrow} ${-arrow * 0.35} L 0 ${-arrow * 1.25} L ${arrow} ${-arrow * 0.35} M ${-arrow} ${arrow * 0.35} L 0 ${arrow * 1.25} L ${arrow} ${arrow * 0.35}`} fill="none" style={{ stroke: "var(--accent-ink)" }} strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {isDragging && (
        <text y={-r * 1.8} textAnchor="middle" fontSize={text} fontWeight={600} style={{ fill: "var(--ink)", paintOrder: "stroke", stroke: "var(--surface)" }} strokeWidth={text * 0.3}>
          {`${name} ${value} ${unit}`}
        </text>
      )}
    </g>
    </g>
  );
}
