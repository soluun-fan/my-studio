import type { BufferGeometry } from "three";
import type { SashFolds } from "@/types/sashFolds";
import { partUvBox } from "./partUvBox";

/** One wound ply shows about this wide (m) on a sash: a deel's бүс wound round three or four times (D-87). */
const PLY_M = 0.03;

/** The wound plies drawn on a sash: across its narrow side, two to five of them as it is wider (a 14 cm бүс five). Null without a texture layout. */
export function sashFoldsOf(geometry: BufferGeometry): SashFolds | null {
  const box = partUvBox(geometry);
  if (!box) return null;
  const isAcrossV = box.maxV - box.minV < box.maxU - box.minU;
  const [from, to] = isAcrossV ? [box.minV, box.maxV] : [box.minU, box.maxU];
  return { isAcrossV, from, to, plies: Math.min(5, Math.max(2, Math.round((to - from) / PLY_M))) };
}
