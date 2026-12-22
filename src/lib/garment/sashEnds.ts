import type { GarmentPiece } from "@/types/garment";

/** The knot is on the wearer's left, a little forward of the side: this far round the sash from the back (0 … 1, round by the left). DECISION(D-71). */
const KNOT_ALONG = 0.32;
/** The second end hangs a little shorter than the first, as a tied sash's do. */
const SHORTER = 0.85;

/**
 * The two ends of a sash tied over the garment (`belt`), as cloth: strips as wide as the sash and `lengthM` long, hanging from its lower edge
 * at the knot, side by side (`Placement.hangsFrom`). Cut in one with the sash on the pattern; in 3D its ring is held taut and these hang free.
 */
export function sashEnds(belt: GarmentPiece, lengthM: number): GarmentPiece[] {
  const width = Math.max(...belt.edges.flatMap(({ points }) => points.map(({ y }) => -y)));
  return [lengthM, lengthM * SHORTER].map((length, k): GarmentPiece => {
    const corners = [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: length }, { x: 0, y: length }];
    return {
      key: `sashEnd${k + 1}`, pieceId: belt.pieceId, finish: "band", hems: [],
      edges: [
        { name: "top", points: [corners[0], corners[1]] },
        { name: "right", points: [corners[1], corners[2]] },
        { name: "bottom", points: [corners[2], corners[3]] },
        { name: "left", points: [corners[0], corners[3]], isBackwards: true },
      ],
      placement: { ...belt.placement, round: "ring", isOver: undefined, hangsFrom: { piece: belt.key, along: KNOT_ALONG, beside: k } },
      lines: [{ points: [...corners, corners[0]], isCut: false }],
    };
  });
}
