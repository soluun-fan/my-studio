import type { PartShape, PieceOutlineEdits } from "@/types/outlineEdits";
import { addedPointNameOf } from "./addedPointNameOf";
import { partKeyOf } from "./partKeyOf";

/**
 * A piece's outline edits with added point `name` taken away (CLO's Delete Point): the two parts it joined become one again,
 * following the drafted segment there (their bends are dropped); later parts of that segment are renumbered.
 */
export function addedPointRemoved(edits: PieceOutlineEdits | undefined, name: string): PieceOutlineEdits | undefined {
  const at = addedPointNameOf(name);
  const points = at ? edits?.added?.[at.segment] : undefined;
  if (!at || !points?.[at.index]) return edits;
  const added = { ...edits?.added, [at.segment]: points.filter((_, k) => k !== at.index) };
  if (added[at.segment].length === 0) delete added[at.segment];
  const shapes: Record<string, PartShape> = {};
  for (const [key, shape] of Object.entries(edits?.shapes ?? {})) {
    const { segment, part } = partKeyOf(key);
    if (segment !== at.segment || part < at.index) shapes[key] = shape;
    else if (part > at.index + 1) shapes[`${segment}/${part - 1}`] = shape;
  }
  return { added, shapes };
}
