import type { EdgeAllowance, PieceAllowances } from "@/types/allowance";
import type { PieceDraft } from "@/types/pattern";
import { outlineSegments } from "./outlineSegments";
import { partKeyOf } from "./partKeyOf";

/**
 * A piece's allowances by segment index (what `finishPiece` reads) from the ones kept by drafted segment key (plan B6): an
 * outline-edited piece names each part's segment in `partKeys`, a drafted one by the point its segment starts at. Every part of
 * a split segment takes its width; only the last part, where the drafted segment ends, takes its corner style.
 */
export function pieceAllowancesOf(draft: PieceDraft, byKey: Record<string, EdgeAllowance>): PieceAllowances {
  const keys = draft.partKeys?.map((partKey) => partKeyOf(partKey).segment) ?? outlineSegments(draft).map((at) => at.start.name);
  return Object.fromEntries(keys.flatMap((key, index) => {
    const set = byKey[key];
    if (!set) return [];
    const isLastPart = keys[index + 1] !== key;
    return [[index, isLastPart ? set : { width: set.width }]];
  }));
}
