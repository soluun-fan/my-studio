import type { PieceDraft, Point } from "@/types/pattern";

/** A fold line of a piece: two points on it, and whether it runs across the grain (the cloth folded crosswise there). */
export type FoldLine = { from: Point; to: Point; isAcrossGrain: boolean };

const isOnLine = (p: Point, a: Point, b: Point) => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / Math.max(1e-9, Math.hypot(b.x - a.x, b.y - a.y)) < 0.01;

/**
 * Each distinct fold of a piece (segments marked `onFold`, those on one line counted once): a tee front has one, along the grain;
 * the deel's body quarter two, its centre line along the grain and its shoulder across it (the cloth folded in four, D-43).
 */
export function foldLinesOf(piece: Pick<PieceDraft, "start" | "outline" | "grainline">): FoldLine[] {
  const { from: g0, to: g1 } = piece.grainline;
  const grain = Math.atan2(g1.y - g0.y, g1.x - g0.x);
  const lines: FoldLine[] = [];
  let at = piece.start;
  for (const segment of piece.outline) {
    const from = at, to = segment.to;
    at = to;
    if (!segment.onFold || Math.hypot(to.x - from.x, to.y - from.y) < 1e-6) continue;
    if (lines.some((line) => isOnLine(from, line.from, line.to) && isOnLine(to, line.from, line.to))) continue;
    // Across the grain when the fold is nearer square to the grain line than along it.
    const turn = Math.abs(Math.sin(Math.atan2(to.y - from.y, to.x - from.x) - grain));
    lines.push({ from, to, isAcrossGrain: turn > Math.SQRT1_2 });
  }
  return lines;
}
