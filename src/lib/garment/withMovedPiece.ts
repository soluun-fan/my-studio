import type { ArrangedPiece, Arrangement } from "@/types/arrangement";
import { arrangedPointOf } from "./arrangedPointOf";

export type PieceMove = Omit<ArrangedPiece, "point">;

/** How far each move may go, as `arrangementSchema` allows. */
const LIMITS: Record<keyof PieceMove, [number, number]> = { around: [-3 * Math.PI, 3 * Math.PI], up: [-1, 1], out: [0, 0.3], spin: [-360, 360] };
/** Rounded so repeated nudges add up to clean numbers (µm, micro-radians, thousandths of a degree). */
const rounded = (value: number) => Math.round(value * 1e6) / 1e6;

/**
 * The arrangement with one cut piece (`key`) moved by hand a step further (D9): `move` adds to the moves it has, each kept within
 * its limits. A piece with no moves left goes back to its plain point, or out of the arrangement when it has none.
 */
export function withMovedPiece(arrangement: Arrangement | undefined, key: string, move: PieceMove): Arrangement | undefined {
  const current = arrangement?.[key], point = arrangedPointOf(current);
  const before: PieceMove = typeof current === "object" ? current : {};
  const next: ArrangedPiece = point ? { point } : {};
  for (const name of Object.keys(LIMITS) as (keyof PieceMove)[]) {
    const [low, high] = LIMITS[name], value = rounded(Math.min(high, Math.max(low, (before[name] ?? 0) + (move[name] ?? 0))));
    if (value) next[name] = value;
  }
  const others = Object.fromEntries(Object.entries(arrangement ?? {}).filter(([other]) => other !== key));
  const hasMoves = Object.keys(next).some((name) => name !== "point");
  const placed = hasMoves ? { ...others, [key]: next } : point ? { ...others, [key]: point } : others;
  return Object.keys(placed).length ? placed : undefined;
}
