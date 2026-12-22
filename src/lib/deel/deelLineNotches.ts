import type { DeelPatternPiece } from "@/types/deelPattern";
import type { Notch } from "@/types/pattern";

/**
 * A deel piece's notches (cm): each nick it draws through its allowance (the collar's shoulder notch, matched to the shoulder fold
 * when the collar is sewn on, `deelCollarPiece`) as a single notch on its sewing line, its angle along the edge (`Notch`).
 */
export function deelLineNotches(piece: DeelPatternPiece): Notch[] {
  return piece.lines.flatMap(({ label, points: [on, out] }) => {
    if (label !== "shoulderNotch" || !out) return [];
    const length = Math.hypot(out.x - on.x, out.y - on.y) || 1, outward = { x: (out.x - on.x) / length, y: (out.y - on.y) / length };
    return [{ at: { x: on.x / 10, y: on.y / 10 }, angle: Math.atan2(outward.x, -outward.y), count: 1 as const }];
  });
}
