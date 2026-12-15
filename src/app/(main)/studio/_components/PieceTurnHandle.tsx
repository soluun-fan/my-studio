import type { PatternPiece, PiecePlacement } from "@/types/pattern";
import { pieceCentre } from "../_features/pieceCentre";
import { usePieceRotate } from "../_features/usePieceRotate";

type PieceTurnHandleProps = {
  piece: PatternPiece;
  placement: PiecePlacement | undefined;
  /** Canvas pixels per cm, so the handle keeps one size on screen at any zoom. */
  scale: number;
  label: string;
  onPlace: (next: PiecePlacement) => void;
};

/** Pixels on screen: the knob's radius, and how far above the piece it stands. */
const RADIUS_PX = 7, REACH_PX = 26;

/**
 * The round knob above the selected piece with the transform tool (CLO's Transform Pattern): drag it round to turn the piece
 * about its centre, Shift for 15° steps. UI only: `data-ui` keeps it out of saved SVG and print.
 */
export default function PieceTurnHandle({ piece, placement, scale, label, onPlace }: PieceTurnHandleProps) {
  const drafted = pieceCentre(piece);
  const centre = { x: drafted.x + (placement?.x ?? 0), y: drafted.y + (placement?.y ?? 0) };
  const handlers = usePieceRotate(placement, centre, onPlace);
  const r = RADIUS_PX / scale;
  const top = (piece.bounds.maxY - piece.bounds.minY) / 2 + REACH_PX / scale;
  return (
    <g data-ui="true" transform={`translate(${centre.x} ${centre.y}) rotate(${placement?.rotation ?? 0})`}>
      <line x1={0} y1={0} x2={0} y2={-top} style={{ stroke: "var(--accent-strong)" }} strokeWidth={1 / scale} strokeDasharray={`${3 / scale} ${3 / scale}`} />
      <circle r={r * 0.5} style={{ fill: "var(--accent-strong)" }} />
      <g role="button" tabIndex={-1} aria-label={label} style={{ cursor: "grab", touchAction: "none" }} {...handlers}>
        <title>{label}</title>
        <circle cy={-top} r={r * 2} fill="transparent" />
        <circle cy={-top} r={r} style={{ fill: "var(--surface)", stroke: "var(--accent-strong)" }} strokeWidth={2 / scale} />
      </g>
    </g>
  );
}
