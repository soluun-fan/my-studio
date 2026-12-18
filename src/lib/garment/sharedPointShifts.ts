import type { Arrangement } from "@/types/arrangement";
import type { GarmentPiece } from "@/types/garment";
import { arrangedPointOf } from "./arrangedPointOf";

/** Room (m) between pieces put side by side on one point, as `freeGarmentPieces` leaves. */
const APART = 0.03;

/** How far (m) round its body part a piece reaches, and where it started round it (its turn, then its middle from `at`). */
function spanOf({ edges, placement: { at, across, isCrosswise, turn } }: GarmentPiece) {
  const points = edges.flatMap((edge) => edge.points), values = points.map((point) => (isCrosswise ? point.y : point.x));
  const [low, high] = [Math.min(...values), Math.max(...values)];
  return { width: high - low, turn, round: ((low + high) / 2 - (isCrosswise ? at.y : at.x)) * across };
}

/**
 * Pieces put on the same arrangement point (C6) lie side by side across it instead of one on another: piece key → how far (m)
 * round the body part its middle sits from the point. Two halves of a front put on the chest point meet on it. They keep the order
 * they lay in round the body before (the order their seams join them, `freeRingOrder`). A piece alone on its point, or moved
 * on it by hand, is not listed.
 */
export function sharedPointShifts(pieces: readonly GarmentPiece[], arrangement: Arrangement): Map<string, number> {
  const byPoint = new Map<string, GarmentPiece[]>();
  for (const piece of pieces) {
    const value = arrangement[piece.key], point = arrangedPointOf(value);
    // Moved round, up, out or turned by hand (D9): placed on purpose, so never spread (belt loops round a belt).
    const isMoved = typeof value === "object" && Boolean(value.around || value.up || value.out || value.spin);
    if (point && !isMoved) byPoint.set(point, [...(byPoint.get(point) ?? []), piece]);
  }
  const shifts = new Map<string, number>();
  for (const group of byPoint.values()) {
    if (group.length < 2) continue;
    const spans = group.map((piece) => ({ key: piece.key, ...spanOf(piece) })).sort((one, other) => one.turn - other.turn || one.round - other.round);
    const total = spans.reduce((sum, { width }) => sum + width, 0) + APART * (spans.length - 1);
    let from = -total / 2;
    for (const { key, width } of spans) {
      shifts.set(key, from + width / 2);
      from += width + APART;
    }
  }
  return shifts;
}
