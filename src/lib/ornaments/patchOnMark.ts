import type { GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Point } from "@/types/pattern";
import { trimRun } from "./trimRun";

const areaOf = (points: readonly Point[]) => points.reduce((sum, p, k) => { const q = points[(k + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0) / 2;

/**
 * A small piece laid over `base` one layer out, in its frame (m), stitched to a mark of its own shape there all round but its first
 * stretch (`outline[0]` → `outline[1]`, left open as a plain patch's top is, so the mark is an open line): an appliqué, a tied bow, a
 * knot button (D-73). The base comes back with the mark; the seam sews the piece's `sewn` edge to it.
 */
export function patchOnMark(base: GarmentPiece, key: string, pieceId: GarmentPiece["pieceId"], outline: readonly Point[]): { base: GarmentPiece; piece: GarmentPiece; seam: GarmentSeam } {
  const turn = trimRun(base, [base.edges[0].name])!.turn;
  // Walked the way round its base is; reversed, the open stretch is still first.
  const round = Math.sign(areaOf(outline)) === turn ? outline.slice() : [outline[1], outline[0], ...outline.slice(2).reverse()];
  const sewn = [...round.slice(1), round[0]];
  const piece: GarmentPiece = {
    key, pieceId, finish: "fabric", hems: ["top"],
    edges: [{ name: "top", points: [round[0], round[1]] }, { name: "sewn", points: sewn }],
    placement: { ...base.placement, layer: (base.placement.layer ?? 0) + 1 },
    lines: [{ points: [...round, round[0]], isCut: false }],
  };
  return { base: { ...base, marks: [...(base.marks ?? []), { name: key, points: sewn }] }, piece, seam: { a: [key, "sewn"], b: [base.key, `mark:${key}`] } };
}
