import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentPiece, GarmentSeam, PieceEdge } from "@/types/garment";

/** An edge the collar's neck edge is sewn to, in order from centre front over the body's left; `isAgainst`: it runs the other way. */
export type CollaredEdge = { piece: string; edge: string; isAgainst: boolean };

/** A collar's sizes (m) and how many times stiffer than its fabric it bends (folded or interfaced). `fall`: none on a mandarin. */
type CollarShape = { length: number; stand: number; fall?: number; strengthen: number };

/**
 * A collar, `length` long, as the parts of one folded strip: the stand sewn round the neckline from centre front to centre front,
 * `stand` high, and on a polo (ALD p.72 ref. 7) the fall turned down over it from the stand's top (a fold, not a seam), `fall`
 * deep, one layer out. Both lie round the neck at its own height, x running from centre front over the body's left, as the front does.
 */
export function collarPieces(pieces: GarmentPiece[], order: CollaredEdge[], { length, stand, fall, strengthen }: CollarShape, neckY: number) {
  const lengths = order.map(({ piece, edge }) => {
    const points = pieces.find(({ key }) => key === piece)?.edges.find(({ name }) => name === edge)?.points;
    if (!points) throw new Error(`No edge ${piece}/${edge} for the collar`);
    return polylineLength(points);
  });
  const total = lengths.reduce((sum, part) => sum + part, 0);
  const cuts = lengths.reduce((at, part) => [...at, at.at(-1)! + (part / total) * length], [0]);
  // Walked as the front is: along the top towards +x, down the end, back along the neck edge, up the start.
  const parts = order.map(({ isAgainst }, k): PieceEdge => {
    const [from, to] = [{ x: cuts[k], y: 0 }, { x: cuts[k + 1], y: 0 }];
    return { name: `part${k}`, points: isAgainst ? [to, from] : [from, to], isBackwards: !isAgainst };
  });
  const ring = { round: "ring" as const, turn: 0, at: { x: 0, y: 0 }, across: 1 as const };
  const standPiece: GarmentPiece = {
    key: "collarStand", pieceId: "collar", finish: "band", hems: [], strengthen,
    edges: [
      { name: "top", points: [{ x: 0, y: -stand }, { x: length, y: -stand }] },
      { name: "end", points: [{ x: length, y: -stand }, { x: length, y: 0 }] },
      ...parts.slice().reverse(),
      { name: "start", points: [{ x: 0, y: 0 }, { x: 0, y: -stand }] },
    ],
    placement: { ...ring, y: neckY },
    lines: [{ points: [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: -stand }, { x: 0, y: -stand }, { x: 0, y: 0 }], isCut: false }],
  };
  const seams: GarmentSeam[] = order.map(({ piece, edge }, k): GarmentSeam => ({ a: ["collarStand", `part${k}`], b: [piece, edge] }));
  if (!fall) return { pieces: [standPiece], seams };
  const corners = [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: fall }, { x: 0, y: fall }];
  const fallPiece: GarmentPiece = {
    key: "collarFall", pieceId: "collar", finish: "band", hems: [], strengthen,
    edges: [
      { name: "top", points: [corners[0], corners[1]] },
      { name: "end", points: [corners[1], corners[2]] },
      { name: "edge", points: [corners[2], corners[3]] },
      { name: "start", points: [corners[3], corners[0]] },
    ],
    placement: { ...ring, y: neckY + stand, layer: 1 },
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  };
  return { pieces: [standPiece, fallPiece], seams: [...seams, { a: ["collarStand", "top"], b: ["collarFall", "top"], isFold: true } satisfies GarmentSeam] };
}
