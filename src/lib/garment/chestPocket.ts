import { chestPocketAt } from "@/lib/pattern/chestPocketAt";
import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import type { PatternPiece } from "@/types/pattern";

/**
 * A tee's chest patch pocket (D-55) in 3D: the front gets a mark where the pocket's sides and bottom are sewn (as a button is fastened
 * to a mark), and the pocket lies over it one layer out, in the front's own frame (m), its top turned down as a hem and left open.
 */
export function chestPocket(front: GarmentPiece, drafted: PatternPiece): { front: GarmentPiece; pocket: GarmentPiece; seam: GarmentSeam } {
  const at = chestPocketAt(drafted);
  const [left, right, top, bottom] = [at.left / 100, at.right / 100, at.top / 100, at.bottom / 100];
  const sewn = [{ x: left, y: top }, { x: left, y: bottom }, { x: right, y: bottom }, { x: right, y: top }];
  const pocket: GarmentPiece = {
    key: "pocket", pieceId: "pocket", finish: "fabric", hems: ["top"],
    // Walked as the front is: across the top towards +x, then back round the sewn sides (drawn the other way, as the mark is).
    edges: [{ name: "top", points: [sewn[0], sewn[3]] }, { name: "sewn", points: sewn, isBackwards: true }],
    placement: { ...front.placement, layer: 1 },
    lines: [{ points: [...sewn, sewn[0]], isCut: false }],
  };
  return {
    front: { ...front, marks: [...(front.marks ?? []), { name: "pocket", points: sewn }] },
    pocket,
    seam: { a: ["pocket", "sewn"], b: ["front", "mark:pocket"] },
  };
}
