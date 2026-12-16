import type { FreePiece } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { OutlineAt, Seam, SeamSide } from "@/types/sewing";

/** The same span on the linked partner (B7): the mirror's outline runs backwards, so segment k is n − 1 − k and `at` is 1 − at. */
const across = (at: OutlineAt, segments: number): OutlineAt => ({ segment: segments - 1 - at.segment, at: 1 - at.at });

/** The spans a side covers, whichever way each is walked: a seam sewn with both sides reversed is the same seam. */
const spansOf = (sides: SeamSide[]) => sides.map(({ piece, from, to, copy }) => {
  const [first, last] = [from, to].sort((one, other) => one.segment - other.segment || one.at - other.at);
  return JSON.stringify([piece, first, last, copy ?? null]);
}).sort().join("|");
const sameSides = (one: SeamSide[], other: SeamSide[]) => spansOf(one) === spansOf(other);

/**
 * The user's seams with their copies on the linked mirrors (CLO's Symmetric Pattern with sewing, B7): a seam whose every side lies
 * on a piece that has a linked partner (a mirror and its source) is sewn again between the partners, id `<id>~mirror`. Each span
 * moves to the partner's outline and, as that outline runs backwards, the spans of a side are joined in the reverse order. A seam
 * between a piece and its own mirror (a centre seam) is its own copy and is not doubled; `linked: false` keeps a seam single.
 */
export function linkedSeams(seams: readonly Seam[], freePieces: readonly FreePiece[], pattern: DraftedPattern): Seam[] {
  const partner = new Map<string, string>();
  freePieces.forEach(({ id, mirror }) => {
    if (!mirror || !pattern.pieces.some((piece) => piece.id === mirror.of)) return;
    partner.set(id, mirror.of);
    partner.set(mirror.of, id);
  });
  if (!partner.size) return [...seams];
  const segmentsOf = (piece: string) => pattern.pieces.find(({ id }) => id === piece)?.outline.length ?? 0;
  const mirrored = (sides: SeamSide[]): SeamSide[] => sides.map((side): SeamSide => {
    const piece = partner.get(side.piece)! as SeamSide["piece"], segments = segmentsOf(piece);
    // A piece cut as a pair: the mirror's left cut is the source's right one.
    const copy = side.copy && (side.copy === "left" ? "right" : "left");
    return { ...side, piece, from: across(side.to, segments), to: across(side.from, segments), ...(copy ? { copy } : {}) };
  }).reverse();
  const copies = seams.flatMap((seam): Seam[] => {
    if (seam.linked === false || seam.from !== "user") return [];
    if (![...seam.a, ...seam.b].every(({ piece }) => partner.has(piece))) return [];
    const copy: Seam = { ...seam, id: `${seam.id}~mirror`, a: mirrored(seam.a), b: mirrored(seam.b) };
    const isItself = [[copy.a, copy.b], [copy.b, copy.a]].some(([a, b]) => sameSides(a, seam.a) && sameSides(b, seam.b));
    const isSewn = seams.some((other) => other.id === copy.id || (sameSides(other.a, copy.a) && sameSides(other.b, copy.b)));
    return isItself || isSewn ? [] : [copy];
  });
  return [...seams, ...copies];
}
