import type { ArrangedPiece } from "@/types/arrangement";
import type { Placement } from "@/types/garment";

/**
 * A placement with the hand moves of D9 applied: turned further round its body part, raised (an arm's height runs down it from
 * the shoulder, so raising there shortens it), set further out, and spun in its own plane. Moves that are absent or zero leave
 * the placement exactly as it was.
 */
export function movedPlacement(placement: Placement, { around, up, out, spin }: ArrangedPiece): Placement {
  const moved = { ...placement };
  if (around) moved.turn = placement.turn + around;
  if (up) moved.y = placement.round === "trunk" || placement.round === "ring" ? placement.y + up : placement.y - up;
  if (out) moved.out = (placement.out ?? 0) + out;
  if (spin) moved.spin = (placement.spin ?? 0) + (spin * Math.PI) / 180;
  return moved;
}
