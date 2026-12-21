import type { CutHalf } from "@/types/cutPiece";
import type { ClothPieceId } from "@/types/freePiece";
import type { SeamSide } from "@/types/sewing";
import { outlineRuns } from "./outlineRuns";

/** Bits of a span shorter than this (cm) are dropped beside longer ones: a span ending a hair past the cut stays on its half. */
const CRUMB_CM = 0.3;

type Bit = { half: number; segment: number; from: number; to: number; length: number };

/**
 * One seam side on a piece that was cut (B9) as sides on its halves (`ids`, in the order of `halves`): a span on one half moves to
 * it, places re-measured on the half's outline; a span running across the cut becomes a span on each half, joined end to end in
 * the same order, so the side sews exactly as before. `lengths`: the old outline's segment lengths (cm). Other pieces' sides stay.
 */
export function cutSeamSide(side: SeamSide, piece: ClothPieceId, halves: readonly CutHalf[], ids: readonly ClothPieceId[], lengths: readonly number[]): SeamSide[] {
  if (side.piece !== piece) return [side];
  const [from, to] = side.isBackwards ? [side.to, side.from] : [side.from, side.to];
  const runs = outlineRuns(lengths.length, from, to);
  const bits = runs.flatMap((run) => halves.flatMap((half, h) => half.parts.flatMap((part, segment): (Bit & { order: number })[] => {
    if (!part || part.segment !== run.segment) return [];
    const low = Math.max(run.from, part.from), high = Math.min(run.to, part.to), width = part.to - part.from;
    if (high - low <= 1e-9) return [];
    return [{ half: h, segment, from: (low - part.from) / width, to: (high - part.from) / width, length: (high - low) * lengths[run.segment], order: low }];
  })).sort((a, b) => a.order - b.order));
  const kept = bits.some(({ length }) => length >= CRUMB_CM) ? bits.filter(({ length }) => length >= CRUMB_CM) : bits;
  const spans = kept.reduce<{ half: number; from: Bit; to: Bit }[]>((joined, bit) => {
    const last = joined.at(-1);
    if (last && last.half === bit.half) last.to = bit;
    else joined.push({ half: bit.half, from: bit, to: bit });
    return joined;
  }, []);
  const ordered = side.isBackwards ? spans.slice().reverse() : spans;
  return ordered.map(({ half, from: first, to: last }): SeamSide => {
    const start = { segment: first.segment, at: first.from }, end = { segment: last.segment, at: last.to };
    return { ...side, piece: ids[half], ...(side.isBackwards ? { from: end, to: start } : { from: start, to: end }) };
  });
}
