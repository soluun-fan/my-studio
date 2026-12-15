import type { DistortionBand, FlatDistortion, FlatPatch } from "@/types/flatten";
import { distortionBands } from "@/lib/flatten/distortionBands";

type FlatDistortionMapProps = {
  /** The flattened region (`flattenPatch`). */
  flat: FlatPatch;
  /** Its distortion (`flatDistortion`). */
  distortion: FlatDistortion;
  /** The turn that puts up on the body at the top (`flatUpTurn`), the same as the piece's outline (`flatOutline`). */
  turn: number;
  /** What the map shows, for screen readers. */
  label: string;
};

const BAND_FILL: Record<DistortionBand, string> = {
  shrunk: "var(--piece-1)",
  true: "var(--ok)",
  stretched: "var(--warn)",
  overstretched: "var(--bad)",
};

/**
 * The distortion map of a piece flattened with the 3D pen (plan B14), drawn in pattern cm (y down) like the piece's outline,
 * so it can sit under it on the 2D sheet: each triangle coloured by its band (`distortionBands`).
 */
export default function FlatDistortionMap({ flat, distortion, turn, label }: FlatDistortionMapProps) {
  const cos = Math.cos(turn), sin = Math.sin(turn);
  const at = (index: number) => {
    const x = flat.points[index * 2], y = flat.points[index * 2 + 1];
    return `${((x * cos - y * sin) * 100).toFixed(2)},${(-(x * sin + y * cos) * 100).toFixed(2)}`;
  };
  const bands = distortionBands(distortion);
  return (
    <g role="img" aria-label={label} opacity={0.75}>
      {bands.map((band, t) => (
        <polygon
          key={t}
          points={[0, 1, 2].map((j) => at(flat.triangles[t * 3 + j])).join(" ")}
          style={{ fill: BAND_FILL[band], stroke: BAND_FILL[band] }}
          strokeWidth={0.02}
        />
      ))}
    </g>
  );
}
