import type { AddedPart, AddedPartId, PartEdge } from "@/types/addedPart";
import type { EdgeRing, ShownPiece, Vec3 } from "@/types/shaping";
import { boundarySides } from "./boundarySides";
import { ringFrame } from "./ringFrame";

/** The pieces an edge of the garment runs on, first found first: a dress's hem is its skirt's, a cuffed sleeve ends at the cuff. */
const OWNERS: Partial<Record<PartEdge | AddedPartId, string[][]>> = {
  hem: [["skirtFront", "skirtBack"], ["pantsFront", "pantsBack"], ["front", "back"]],
  sleeveHem: [["cuff"], ["sleeve"]],
  armhole: [["armholeBand"]],
};
/** Points of two pieces nearer than this (m) are sewn together. */
const SEWN = 0.004;
/** The edge lies within this (m) of its ring, up or down: folds and a curved hem, but not the neckline. */
const NEAR = 0.12;

const cell = ([x, y, z]: Vec3, dx = 0, dy = 0, dz = 0) => `${Math.floor(x / SEWN) + dx} ${Math.floor(y / SEWN) + dy} ${Math.floor(z / SEWN) + dz}`;
const AROUND = [-1, 0, 1];

/**
 * The free edge of a hem, a sleeve or a part exactly as its cloth hangs, fold by fold: pairs of points, one pair per line. What is
 * sewn to another piece is a seam, not the edge, but for the parts hanging from this very edge.
 */
export function freeEdgeLines(on: PartEdge | AddedPartId, pieces: ShownPiece[], parts: AddedPart[], rings: EdgeRing[]): Vec3[] {
  const owners = (OWNERS[on] ?? [[on]]).find((ids) => pieces.some(({ pieceId }) => ids.includes(pieceId)));
  if (!owners || rings.length === 0) return [];
  const below = new Set<string>([on]);
  for (const part of parts) if (below.has(part.on)) below.add(part.id);
  below.delete(on);

  // Which pieces have a point in each small cell of the room; a piece sewn to itself (a sleeve's underarm) has two there.
  const edges = pieces.filter(({ pieceId }) => !below.has(pieceId)).map((piece) => ({ piece, sides: boundarySides(piece) }));
  const holders = new Map<string, { key: string; i: number }[]>();
  for (const { piece, sides } of edges) {
    for (const { i, at } of new Map(sides.flat().map((end) => [end.i, end])).values()) holders.set(cell(at), [...(holders.get(cell(at)) ?? []), { key: piece.key, i }]);
  }
  const isSewn = (key: string, i: number, at: Vec3) => AROUND.some((dx) => AROUND.some((dy) => AROUND.some((dz) => holders.get(cell(at, dx, dy, dz))?.some((one) => one.key !== key))))
    || Boolean(holders.get(cell(at))?.some((one) => one.key === key && Math.abs(one.i - i) > 1));
  const isNear = (at: Vec3) => rings.some(({ centre, hangs }) => Math.abs(ringFrame(centre, hangs).alongOf(at)) < NEAR);
  return edges.filter(({ piece }) => owners.includes(piece.pieceId)).flatMap(({ piece, sides }) => sides
    .filter(([a, b]) => !(isSewn(piece.key, a.i, a.at) && isSewn(piece.key, b.i, b.at)) && isNear(a.at) && isNear(b.at))
    .flatMap(([a, b]) => [a.at, b.at]));
}
