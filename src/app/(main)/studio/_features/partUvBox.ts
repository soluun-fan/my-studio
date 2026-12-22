import type { BufferGeometry } from "three";

/** Half the width (m) of the band round the centre line where a piece's top at its centre is looked for. */
const CENTRE_M = 0.03;

/**
 * A cloth piece's extent in its texture layout (m of fabric: u across, v up the piece), and the top of its centre line (the
 * neckline at the centre, where a motif is placed under, D-72). Null without a layout.
 */
export function partUvBox(geometry: BufferGeometry): { minU: number; maxU: number; minV: number; maxV: number; centreTopV: number } | null {
  const uv = geometry.getAttribute("uv");
  if (!uv) return null;
  const count = (geometry.userData as { count?: number }).count ?? uv.count;
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity, centreTopV = -Infinity;
  for (let k = 0; k < count; k++) {
    const u = uv.getX(k), v = uv.getY(k);
    minU = Math.min(minU, u); maxU = Math.max(maxU, u); minV = Math.min(minV, v); maxV = Math.max(maxV, v);
    if (Math.abs(u) < CENTRE_M) centreTopV = Math.max(centreTopV, v);
  }
  if (!Number.isFinite(minU)) return null;
  return { minU, maxU, minV, maxV, centreTopV: Number.isFinite(centreTopV) ? centreTopV : maxV };
}
