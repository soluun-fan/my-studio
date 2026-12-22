import { hullGirth } from "@/lib/body/hullGirth";
import type { Mannequin } from "@/types/mannequin";

/** Points this far (m) above and below a height count as on it. */
const SLICE_M = 0.01;

/** Round the body's trunk (m, as a tape lies) at its widest between two heights (world m): what a belt worn there goes round. */
export function trunkGirthAt({ surface: { positions, parts } }: Mannequin, lowY: number, highY: number): number {
  let widest = 0;
  for (let y = lowY; y <= highY + 1e-9; y += SLICE_M) {
    const loop = parts.flatMap((part, v) => (part.startsWith("arm") || part === "head" || Math.abs(positions[v * 3 + 1] - y) > SLICE_M ? [] : [positions[v * 3], positions[v * 3 + 2]]));
    if (loop.length >= 6) widest = Math.max(widest, hullGirth(loop));
  }
  return widest;
}
