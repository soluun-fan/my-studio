import type { FreePiece } from "@/types/freePiece";
import type { GarmentDesign, GarmentSeam } from "@/types/garment";
import type { DraftedPattern } from "@/types/pattern";
import type { Seam } from "@/types/sewing";
import { edgeLoopOf } from "./edgeLoopOf";
import { seamSideCopies, type SideCopy } from "./seamSideCopies";
import { splitPieceEdges } from "./splitPieceEdges";

/** Steps (m) at which a span is checked against edges sewn already. */
const PROBE_M = 0.004;
/** Shares of a side closer than this are one place. */
const SAME_SHARE = 1e-4;

type Sided = SideCopy & { length: number };
type Pair = { a: { piece: number; at: number; isBackwards: boolean }; b: { piece: number; at: number; isBackwards: boolean } };

const turned = (side: Sided[]): Sided[] => side.slice().reverse().map((span) => ({ ...span, from: span.to, to: span.from, isBackwards: !span.isBackwards }));
/** Where a share of a side (0 … 1 of its whole length) lies: on which piece, how far round it. */
function placeOn(side: Sided[], share: number) {
  const total = side.reduce((sum, { length }) => sum + length, 0);
  let left = share * total;
  for (const [k, span] of side.entries()) {
    if (left <= span.length || k === side.length - 1) return { piece: span.piece, at: span.from + (span.isBackwards ? -left : left), isBackwards: span.isBackwards };
    left -= span.length;
  }
  throw new Error("A seam side has no span");
}
const sharesOf = (side: Sided[]) => {
  const total = side.reduce((sum, { length }) => sum + length, 0);
  return side.map((_, k) => side.slice(0, k + 1).reduce((sum, { length }) => sum + length, 0) / total);
};

/**
 * Sews the user's seams (`GarmentSpec.seams`, C1–C2) into a garment design: each span's ends become edge ends on its cut
 * pieces, and the two sides are paired part by part in proportion to length, so a longer side gathers into a shorter one
 * (M:N). A seam whose span cannot be found, or lies on an edge sewn already, is left out and listed in `skipped`.
 */
export function sewUserSeams(design: GarmentDesign, seams: readonly Seam[], pattern: DraftedPattern, freePieces?: readonly FreePiece[]): { design: GarmentDesign; skipped: string[] } {
  const loops = design.pieces.map((piece) => edgeLoopOf(piece.edges));
  const sewn = new Set(design.seams.flatMap(({ a, b }) => [a.join("/"), b.join("/")]));
  const taken = design.pieces.map(() => new Set<number>());
  const cuts = design.pieces.map((): number[] => []);
  const pairs: (Pair & { seam: Seam })[] = [];
  const skipped: string[] = [];
  const sided = (copy: SideCopy): Sided => {
    const { total } = loops[copy.piece], run = copy.isBackwards ? copy.from - copy.to : copy.to - copy.from;
    return { ...copy, length: ((run % total) + total) % total };
  };
  // The probes along a span, as edge names and steps round the loop, to find it sewn already or crossing another user seam.
  const probes = ({ piece, from, isBackwards, length }: Sided) => {
    const count = Math.max(2, Math.ceil(length / PROBE_M));
    return Array.from({ length: count }, (_, k) => {
    const at = from + (isBackwards ? -1 : 1) * length * ((k + 0.5) / count), { total } = loops[piece];
    return { edge: design.pieces[piece].edges[loops[piece].edgeAt(at)].name, step: Math.floor((((at % total) + total) % total) / PROBE_M) };
    });
  };
  for (const seam of seams) {
    const found = [...seam.a, ...seam.b].map((side) => seamSideCopies(side, design.pieces, pattern, freePieces));
    const count = Math.min(...found.map((copies) => copies.length));
    if (!count) { skipped.push(seam.id); continue; }
    for (let copy = 0; copy < count; copy++) {
      const a = found.slice(0, seam.a.length).map((copies) => sided(copies[copy]));
      const sideB = found.slice(seam.a.length).map((copies) => sided(copies[copy]));
      const b = seam.flip ? turned(sideB) : sideB;
      const spans = [...a, ...b];
      const isClear = spans.every((span) => span.length > PROBE_M && probes(span).every(({ edge, step }) =>
        !sewn.has(`${design.pieces[span.piece].key}/${edge}`) && !taken[span.piece].has(step)));
      if (!isClear) { if (!skipped.includes(seam.id)) skipped.push(seam.id); continue; }
      spans.forEach((span) => probes(span).forEach(({ step }) => taken[span.piece].add(step)));
      const shares = [0, ...sharesOf(a), ...sharesOf(b)].sort((x, y) => x - y).filter((share, k, all) => k === 0 || share - all[k - 1] > SAME_SHARE);
      for (const span of spans) cuts[span.piece].push(span.from, span.to);
      for (const share of shares) for (const side of [a, b]) { const place = placeOn(side, share); cuts[place.piece].push(place.at); }
      shares.slice(1).forEach((share, k) => {
        const middle = (share + shares[k]) / 2;
        pairs.push({ seam, a: placeOn(a, middle), b: placeOn(b, middle) });
      });
    }
  }
  const pieces = design.pieces.map((piece, k) => { const split = splitPieceEdges(piece, cuts[k]); return { ...split, edges: [...split.edges] }; });
  const splitLoops = pieces.map((piece) => edgeLoopOf(piece.edges));
  const ends = (side: Pair["a"]): [string, string] => {
    const piece = pieces[side.piece], e = splitLoops[side.piece].edgeAt(side.at), edge = piece.edges[e];
    // The part is sewn in the side's direction: its points run that way, and the outline walks it the other way if backwards.
    if (Boolean(edge.isBackwards) !== side.isBackwards) piece.edges[e] = { ...edge, points: edge.points.slice().reverse(), isBackwards: side.isBackwards };
    return [piece.key, edge.name];
  };
  const added = pairs.map(({ seam, a, b }): GarmentSeam => ({
    a: ends(a), b: ends(b), id: seam.id, ...(seam.kind && { kind: seam.kind }), ...(seam.kind === "fold" && seam.fold ? { fold: seam.fold } : {}),
  }));
  return { design: { ...design, pieces, seams: [...design.seams, ...added] }, skipped };
}
