import type { Point } from "@/types/pattern";
import type { ShownPiece } from "@/types/shaping";

/**
 * A panel's shares as a patch's place is kept (`patchPlaceOf`): x from the wearer's right (0) to left (1) across the whole front or
 * back, both legs side by side on trousers; y down the panel. `uvAt` gives the panel's pattern point (m) at a share, `shareAt` the
 * other way. Which way the pattern runs, and which leg it is, is read off where the cloth hangs.
 */
export function patchPanel({ position, uv, pieceId }: ShownPiece) {
  const count = uv.length / 2;
  let [meanX, meanU, bottom, top] = [0, 0, Infinity, -Infinity];
  for (let i = 0; i < count; i++) { meanX += position[i * 3] / count; meanU += uv[i * 2] / count; bottom = Math.min(bottom, uv[i * 2 + 1]); top = Math.max(top, uv[i * 2 + 1]); }
  let together = 0;
  for (let i = 0; i < count; i++) together += (position[i * 3] - meanX) * (uv[i * 2] - meanU);
  const isLeg = pieceId === "pantsFront" || pieceId === "pantsBack", side = isLeg && meanX < 0 ? -1 : 1;
  // The drafted x grows to the wearer's left (+x in the room), or outward on a leg.
  const along = (together < 0 ? -1 : 1) * side;
  let reach = 0;
  for (let i = 0; i < count; i++) reach = Math.max(reach, uv[i * 2] * along);
  return {
    /** Whether a share across falls on this panel (always, unless it is one of two legs). */
    holds: (x: number) => !isLeg || x < 0.5 === side < 0,
    uvAt: ({ x, y }: Point) => ({ u: (x * 2 - 1) * side * reach * along, v: top - y * (top - bottom) }),
    shareAt: (u: number, v: number): Point => ({ x: ((u * along * side) / reach + 1) / 2, y: (top - v) / (top - bottom) }),
  };
}
