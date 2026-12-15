import type { Point } from "@/types/pattern";
import type { PieceOutlineEdits } from "@/types/outlineEdits";
import { addedPointNameOf } from "./addedPointNameOf";

/** A piece's outline edits with added point `name` moved to `offset` (cm from where it sits on the drafted segment); null puts it back there. */
export function addedPointMoved(edits: PieceOutlineEdits | undefined, name: string, offset: Point | null): PieceOutlineEdits | undefined {
  const at = addedPointNameOf(name);
  const points = at ? edits?.added?.[at.segment] : undefined;
  if (!at || !points?.[at.index]) return edits;
  const moved = points.map((point, k) => (k === at.index ? { ...point, by: offset ?? { x: 0, y: 0 } } : point));
  return { ...edits, added: { ...edits?.added, [at.segment]: moved } };
}
