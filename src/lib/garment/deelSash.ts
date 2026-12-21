import type { GarmentPiece } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** The sash is tied snug: its ring holds to the body's waist plus this much (m) for the deel's plies under it (as the dress's, D-38). */
const OVER_CLOTH_M = 0.04;
/** Its finished height (m): the studio sash's 4 cm (`draftDeelPattern`). TODO(pattern-maker): a deel's бүс is wider and wound twice. */
const HEIGHT_M = 0.04;

/** Half the block's width (m) where its side line crosses `y` (m, down from the shoulder fold). */
function halfWidthAt(side: Point[], y: number): number {
  for (let k = 1; k < side.length; k++) {
    const [a, b] = [side[k - 1], side[k]];
    if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  }
  return Math.max(...side.map(({ x }) => x));
}

/**
 * A deel's sash (P1) as worn: a ring round the deel at the draft's waist line, as long as the deel is round there (four quarters),
 * closed at the back and held only by its own snugness at the waist, as the dress's sash (`sashRing`). Its tails are on the pattern only.
 */
export function deelSash(side: Point[], waistY: number, waistCm: number, neckY: number): GarmentPiece {
  const length = 4 * halfWidthAt(side, waistY);
  const corners = [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: -HEIGHT_M }, { x: 0, y: -HEIGHT_M }];
  return {
    key: "sash", pieceId: "sash", finish: "band", hems: [], elasticLength: Math.min(length, waistCm / 100 + OVER_CLOTH_M),
    edges: [
      { name: "bottom", points: [corners[0], corners[1]] },
      { name: "end", points: [corners[1], corners[2]] },
      { name: "top", points: [corners[2], corners[3]] },
      { name: "start", points: [corners[0], corners[3]], isBackwards: true },
    ],
    placement: { round: "ring", turn: Math.PI, at: { x: 0, y: 0 }, y: neckY - waistY + HEIGHT_M / 2, across: -1, layer: 3 },
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  };
}
