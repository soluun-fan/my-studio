import type { GarmentPiece, GarmentSeam, Placement } from "@/types/garment";
import type { PieceId } from "@/types/pattern";

/** An edge the band is sewn to, in order round the body from centre back over the left side. `isAgainst`: it runs the other way. */
export type BandedEdge = { piece: string; edge: string; length: number; isAgainst: boolean };
type BandOptions = { id: PieceId; length: number; height: number; y: number; elasticLength?: number; /** Another key than the id (two bands of one piece). */ key?: string; /** Round another body part than the trunk. */ placement?: Placement; /** Left open at centre back (a back zip's band, P2.2): its ends are not sewn together. */ isOpen?: boolean };

/** A straight band (neckband, waistband) closed into a ring at centre back (unless `isOpen`) and sewn to the garment's open edge below it. */
export function bandPiece({ id, length, height, y, elasticLength, key = id, placement, isOpen = false }: BandOptions, banded: BandedEdge[]): { piece: GarmentPiece; seams: GarmentSeam[] } {
  const total = banded.reduce((sum, edge) => sum + edge.length, 0);
  let walked = 0;
  const parts = banded.map((edge, k) => {
    const from = { x: (walked / total) * length, y: 0 };
    walked += edge.length;
    const to = { x: (walked / total) * length, y: 0 };
    return { name: `part${k}`, points: edge.isAgainst ? [to, from] : [from, to], isBackwards: edge.isAgainst };
  });
  const corners = [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: -height }, { x: 0, y: -height }];
  const piece: GarmentPiece = {
    key, pieceId: id, finish: "band", hems: [], elasticLength,
    edges: [
      ...parts,
      { name: "end", points: [corners[1], corners[2]] },
      { name: "top", points: [corners[2], corners[3]] },
      { name: "start", points: [corners[0], corners[3]], isBackwards: true },
    ],
    placement: placement ?? { round: "ring", turn: Math.PI, at: { x: 0, y: 0 }, y, across: -1 },
    lines: [{ points: [...corners, corners[0]], isCut: false }],
  };
  return {
    piece,
    seams: [...banded.map((edge, k): GarmentSeam => ({ a: [key, `part${k}`], b: [edge.piece, edge.edge] })), ...(isOpen ? [] : [{ a: [key, "start"], b: [key, "end"] } as GarmentSeam])],
  };
}
