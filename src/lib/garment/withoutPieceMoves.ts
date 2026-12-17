import type { Arrangement } from "@/types/arrangement";
import { arrangedPointOf } from "./arrangedPointOf";

/**
 * The arrangement with the hand moves (D9) of these cut pieces undone: each goes back to its arrangement point (C6), or, with none,
 * to where its garment lays it. Nothing left: no arrangement at all.
 */
export function withoutPieceMoves(arrangement: Arrangement | undefined, keys: readonly string[]): Arrangement | undefined {
  const placed: Arrangement = {};
  for (const [key, value] of Object.entries(arrangement ?? {})) {
    const point = arrangedPointOf(value);
    if (!keys.includes(key)) placed[key] = value;
    else if (point) placed[key] = point;
  }
  return Object.keys(placed).length ? placed : undefined;
}
