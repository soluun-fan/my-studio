import { freePatternPiece } from "@/lib/pattern/freePatternPiece";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { pieceAllowancesOf } from "@/lib/pattern/pieceAllowancesOf";
import type { EdgeAllowance } from "@/types/allowance";
import type { CutHalf } from "@/types/cutPiece";
import type { FreePiece } from "@/types/freePiece";
import type { PieceDraft } from "@/types/pattern";

/**
 * A cut piece's allowances set by hand (B6) on its halves (B9), each keyed as its own segments are named: every part of an old
 * edge takes its width, and its corner style where the old edge ended. The cut edges are not listed, so they take the piece's
 * own allowance, as a newly drawn edge would. Undefined for a half with none.
 */
export function cutAllowances(piece: PieceDraft, byKey: Record<string, EdgeAllowance> | undefined, halves: readonly CutHalf[], drawn: readonly FreePiece[]): (Record<string, EdgeAllowance> | undefined)[] {
  if (!byKey) return halves.map(() => undefined);
  const old = pieceAllowancesOf(piece, byKey);
  return halves.map((half, h) => {
    const keys = outlineSegments(freePatternPiece(drawn[h])).map(({ start }) => start.name);
    const entries = half.parts.flatMap((part, index): [string, EdgeAllowance][] => {
      const set = part && old[part.segment];
      if (!part || !set) return [];
      return [[keys[index], part.to >= 1 - 1e-9 ? set : { width: set.width }]];
    });
    return entries.length ? Object.fromEntries(entries) : undefined;
  });
}
