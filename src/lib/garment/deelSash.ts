import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { Point } from "@/types/pattern";
import type { SashFit } from "@/types/style";
import { drawnInUnder } from "./drawnInUnder";
import { sashFitOffset } from "./sashFitOffset";
import { LAYER_GAP } from "./layerGap";
import { trunkGirthAt } from "./trunkGirthAt";

/** The sash is tied snug: its ring holds to the body's waist plus this much (m) for the deel's plies under it (as the dress's, D-38). */
const OVER_CLOTH_M = 0.11;
/** A deel is two fronts over one another at the waist, and the gathers of both: drawn in to the waist and 2 cm, they folded through each other. */
const PLIES_EASE_M = 0.08;
/** Laid out over the deel's back and two fronts. */
const LAYER = 3;

/** Half the block's width (m) where its side line crosses `y` (m, down from the shoulder fold). */
function halfWidthAt(side: Point[], y: number): number {
  for (let k = 1; k < side.length; k++) {
    const [a, b] = [side[k - 1], side[k]];
    if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  }
  return Math.max(...side.map(({ x }) => x));
}

/**
 * A deel's sash (P1) as worn: a ring tied round the deel at the wearer's own waist waist, as long as the deel is round
 * at its waist line `waistY` (four quarters), closed at the back and held by its own snugness. Its ends are tucked in: none hang from it (D-71 amended). `height`: its finished width (m).
 * `fit` ties it snug or loose (D-96), the plies under it drawn in by as much.
 * Not at the draft's waist line: the form's waist lies 2 to 7 cm above that, so a sash put on there started on the hips' slope and slid.
 */
export function deelSash(side: Point[], waistY: number, mannequin: Mannequin, height: number, fit?: SashFit): { piece: GarmentPiece; drawnIn: GarmentDesign["drawnIn"] } {
  // Long enough to be laid right round the deel, whose panels start one layer after another inside it.
  const girth = 4 * halfWidthAt(side, waistY), length = girth + 2 * Math.PI * LAYER * LAYER_GAP;
  const corners = [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: -height }, { x: 0, y: -height }];
  const y = mannequin.landmarks.waistY - height / 2, body = trunkGirthAt(mannequin, y, y + height);
  const piece: GarmentPiece = {
    key: "sash", pieceId: "sash", finish: "band", hems: [], elasticLength: Math.min(length, body + OVER_CLOTH_M + sashFitOffset(fit)),
    edges: [
      { name: "bottom", points: [corners[0], corners[1]] },
      { name: "end", points: [corners[1], corners[2]] },
      { name: "top", points: [corners[2], corners[3]] },
      { name: "start", points: [corners[0], corners[3]], isBackwards: true },
    ],
    placement: { round: "ring", turn: Math.PI, at: { x: 0, y: 0 }, y, across: -1, isOver: true },
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  };
  return { piece, drawnIn: drawnInUnder(piece, girth, body, PLIES_EASE_M + sashFitOffset(fit)) };
}
