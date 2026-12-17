import type { FreePiece } from "@/types/freePiece";
import type { GarmentPiece, PieceEdge } from "@/types/garment";
import type { Seam, SeamSide } from "@/types/sewing";

/** Pieces laid side by side round the body: their order, and where the centre front falls (the first piece right of it), if found. */
export type RingOrder = { order: number[]; front: number | null };

type Link = { left: number; right: number; drop: number };

const xsOf = (points: PieceEdge["points"]) => points.map(({ x }) => x);
const middleXOf = ({ edges }: GarmentPiece) => { const xs = edges.flatMap((edge) => xsOf(edge.points)); return (Math.min(...xs) + Math.max(...xs)) / 2; };
const topOf = ({ edges }: GarmentPiece) => Math.min(...edges.flatMap((edge) => edge.points.map(({ y }) => y)));

/** The cut piece and edge a seam side names (a pair's first cut), with which side of the piece the edge lies on; none unless upright. */
function sideOf(side: SeamSide, pieces: readonly GarmentPiece[]) {
  const k = pieces.findIndex(({ key }) => key === side.piece);
  const edge = pieces[k]?.edges.find(({ name }) => name === `s${side.from.segment + 1}`);
  if (!edge) return null;
  const xs = xsOf(edge.points), ys = edge.points.map(({ y }) => y);
  // Only edges that run up and down (centre and side seams) say what sits beside what; a shoulder or hem seam does not.
  if (Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys)) return null;
  const meanX = xs.reduce((sum, x) => sum + x, 0) / xs.length;
  return { k, isRight: meanX > middleXOf(pieces[k]), drop: Math.min(...ys) - topOf(pieces[k]) };
}

/** Rotates a ring `[b … a]` so the join a | b falls nearest the middle of the strip; returns the strip and where b starts. */
function centredRing(ring: number[], widths: readonly number[]) {
  const total = ring.reduce((sum, k) => sum + widths[k], 0);
  let best = 0, bestOff = Infinity, before = total;
  ring.forEach((k, s) => {
    // Starting the strip at ring[s]: the pieces ring[s..] come before b.
    const off = Math.abs(before - total / 2);
    if (off < bestOff) [best, bestOff] = [s, off];
    before -= widths[k];
  });
  return { strip: [...ring.slice(best), ...ring.slice(0, best)], front: best === 0 ? 0 : ring.length - best };
}

/**
 * The order drawn pieces lie in round the body, from their seams, as a seamstress would hold them up: a piece sewn by its right
 * (upright) edge to another's left edge lies just left of it, whatever order they were drawn in. The centre front is the seam
 * joining a piece to its own mirror (B7) whose top drops furthest below the piece's top (a front neck is deeper than a back one).
 * Pieces sewn to nothing keep their drawing order, after the sewn ones.
 */
export function freeRingOrder(pieces: readonly GarmentPiece[], freePieces: readonly FreePiece[], seams: readonly Seam[], widths: readonly number[]): RingOrder {
  const next = new Map<number, number>(), prev = new Map<number, number>(), links: Link[] = [];
  const mirrorOf = new Map<string, string>(freePieces.flatMap(({ id, mirror }) => (mirror ? [[id, mirror.of], [mirror.of, id]] : [])));
  for (const seam of seams) {
    const [a, b] = [seam.a[0], seam.b[0]].map((side) => side && sideOf(side, pieces));
    if (!a || !b || a.k === b.k || a.isRight === b.isRight) continue;
    const [left, right] = a.isRight ? [a, b] : [b, a];
    if (next.has(left.k) || prev.has(right.k)) continue;
    next.set(left.k, right.k);
    prev.set(right.k, left.k);
    if (mirrorOf.get(pieces[left.k].key) === pieces[right.k].key) links.push({ left: left.k, right: right.k, drop: Math.max(left.drop, right.drop) });
  }
  const centre = [...links].sort((one, other) => other.drop - one.drop)[0];
  const seen = new Set<number>(), groups: { strip: number[]; front: number | null }[] = [];
  const walk = (from: number) => { const chain = [from]; seen.add(from); for (let k = next.get(from); k !== undefined && !seen.has(k); k = next.get(k)) { chain.push(k); seen.add(k); } return chain; };
  const withFront = (strip: number[]) => ({ strip, front: centre && strip.includes(centre.right) && strip.includes(centre.left) ? strip.indexOf(centre.right) : null });
  // Open chains first, from their left ends, then closed rings (a whole top sewn round): the centre front's ring opened there.
  pieces.forEach((_, k) => { if (!seen.has(k) && !prev.has(k)) groups.push(withFront(walk(k))); });
  if (centre && !seen.has(centre.right)) groups.push(centredRing(walk(centre.right), widths));
  pieces.forEach((_, k) => { if (!seen.has(k)) groups.push({ strip: walk(k), front: null }); });
  // The group holding the centre front goes first: its join sits on the body's front line, the others lie beyond it.
  groups.sort((one, other) => Number(other.front !== null) - Number(one.front !== null));
  return { order: groups.flatMap(({ strip }) => strip), front: groups[0]?.front ?? null };
}
