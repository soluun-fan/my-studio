import type { ClothPieceId } from "@/types/freePiece";
import type { Marker } from "@/types/marker";

type MarkerSheetProps = {
  /** The laid marker (`layMarker`). */
  marker: Marker;
  /** What the sheet shows, for screen readers. */
  label: string;
};

/**
 * A marker drawn to scale (plan I5) in fabric cm: the fabric used (selvedges top and bottom), every piece cut on it in its
 * piece colour, a pair's mirrored copy lighter, a fold piece's halves meeting at a dashed fold. An `<svg>` that fills its box.
 */
export default function MarkerSheet({ marker, label }: MarkerSheetProps) {
  const ids = [...new Set(marker.placements.map((placed) => placed.pieceId))];
  const colourOf = (id: ClothPieceId) => `var(--piece-${(ids.indexOf(id) % 5) + 1})`;
  const pad = 2;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${-pad} ${-pad} ${marker.lengthCm + 2 * pad} ${marker.widthCm + 2 * pad}`}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
    >
      <rect width={marker.lengthCm} height={marker.widthCm} style={{ fill: "var(--surface-2)", stroke: "var(--ink)" }} strokeWidth={0.3} />
      {marker.placements.map((placed) => (
        <g key={`${placed.pieceId}-${placed.copy}`} style={{ fill: colourOf(placed.pieceId), stroke: "var(--ink)" }} fillOpacity={placed.mirrored ? 0.55 : 0.85}>
          {placed.outline.map((polygon, k) => (
            <polygon key={k} points={polygon.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ")} strokeWidth={0.2} strokeDasharray={placed.unfolded ? "1 0.6" : undefined} />
          ))}
        </g>
      ))}
    </svg>
  );
}
