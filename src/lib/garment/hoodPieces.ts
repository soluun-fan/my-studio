import { VIEWER } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern } from "@/types/pattern";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { taggedEdgeNames } from "./taggedEdgeNames";

/** The hood starts this far (m) above its neck seam and is drawn down onto it: started level, its slack was sewn into folds through each other at the neck. Only with a head to hold it up: on a dress form a raised hood fell in on itself. */
const ABOVE_SEAM = 0.04;

/**
 * A hooded tee's hood (D-58, ALD p.157): its two halves, each round the head from the centre back (its point 1 at the back neck)
 * towards the face, the body's left one first, then its mirror image. The halves are sewn together along the head curve and each
 * to the whole neckline: the back neck from the centre back to the shoulder, the front neck from the centre front to the shoulder,
 * edges that run, as the tee's, from the centre outwards. The front edge is hemmed.
 */
export function hoodPieces(pattern: DraftedPattern, { surface }: Mannequin): Pick<GarmentDesign, "pieces" | "seams"> {
  const piece = patternPieceOf(pattern, "hood"), above = surface.parts.includes("head") ? ABOVE_SEAM : 0;
  // The front neck is drawn from the shoulder to the centre front: it is sewn the other way.
  const names = taggedEdgeNames(piece).map((name) => (name.name === "neckFront" ? { ...name, isBackwards: true } : name));
  const halves = (["Left", "Right"] as const).map((side): GarmentPiece => {
    const isMirrored = side === "Right";
    return {
      key: `hood${side}`, pieceId: "hood", edges: pieceEdges(piece, names, isMirrored), finish: "fabric", hems: ["front"], lines: flatLines(piece, isMirrored),
      // Pattern x runs round the back towards the face: on the body's left for the first half, its right for the mirrored one.
      placement: { round: "ring", turn: Math.PI, at: { x: 0, y: piece.start.y / 100 }, y: VIEWER.neckY + above, across: -1 },
    };
  });
  const seams: GarmentSeam[] = [{ a: ["hoodLeft", "crown"], b: ["hoodRight", "crown"] }];
  for (const side of ["Left", "Right"]) {
    seams.push({ a: [`hood${side}`, "neckBack"], b: ["back", `neck${side}`] }, { a: [`hood${side}`, "neckFront"], b: ["front", `neck${side}`] });
  }
  return { pieces: halves, seams };
}
