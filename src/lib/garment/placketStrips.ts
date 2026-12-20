import type { GarmentPiece, GarmentSeam, PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** Bends this many times stiffer than the fabric: a placket is interfaced. TODO(pattern-maker). */
const INTERFACED = 3;

const edgeOf = (piece: GarmentPiece, name: string): PieceEdge => {
  const edge = piece.edges.find((candidate) => candidate.name === name);
  if (!edge) throw new Error(`No edge ${piece.key}/${name} for the placket`);
  return edge;
};

/**
 * The polo's two placket strips (D-49) in the front's own frame, each filling the opening cut at centre front: the over strip sewn
 * to its side on the wearer's right (women's right over left), the under strip to the wearer's left, both across its
 * foot. The over strip starts one layer out. Each top is split at centre front: its outer half is sewn to the collar.
 */
export function placketStrips(front: GarmentPiece): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const left = edgeOf(front, "placketLeft").points;
  const [top, foot, half] = [left.at(-1)!.y, left[0].y, left[0].x];
  const at = (x: number, y: number): Point => ({ x, y });
  const strip = (key: string, isOver: boolean): GarmentPiece => {
    // Walked as the front is: across the top towards +x, down the +x side, back along the foot, up the −x side.
    const [a, b, c, d, topMid, footMid] = [at(-half, top), at(half, top), at(half, foot), at(-half, foot), at(0, top), at(0, foot)];
    const edges: PieceEdge[] = isOver
      ? [
        { name: "topOut", points: [a, topMid] }, { name: "topIn", points: [topMid, b] }, { name: "free", points: [b, c] },
        { name: "footIn", points: [footMid, c], isBackwards: true }, { name: "footOut", points: [footMid, d] },
        { name: "outer", points: [d, a] },
      ]
      : [
        { name: "topIn", points: [a, topMid] }, { name: "topOut", points: [topMid, b] }, { name: "outer", points: [c, b], isBackwards: true },
        { name: "footOut", points: [footMid, c], isBackwards: true }, { name: "footIn", points: [footMid, d] },
        { name: "free", points: [d, a] },
      ];
    return {
      key, pieceId: "placket", edges, finish: "band", hems: [], strengthen: INTERFACED,
      placement: { ...front.placement, ...(isOver && { layer: 1 }) },
      lines: [{ points: [a, b, c, d, a], isCut: false }],
    };
  };
  const over = strip("placketOver", true), under = strip("placketUnder", false);
  return {
    pieces: [over, under],
    seams: [
      { a: ["placketOver", "outer"], b: ["front", "placketRight"] },
      { a: ["placketOver", "footIn"], b: ["front", "placketBaseLeft"] },
      { a: ["placketOver", "footOut"], b: ["front", "placketBaseRight"] },
      { a: ["placketUnder", "outer"], b: ["front", "placketLeft"] },
      { a: ["placketUnder", "footOut"], b: ["front", "placketBaseLeft"] },
      { a: ["placketUnder", "footIn"], b: ["front", "placketBaseRight"] },
    ],
  };
}
