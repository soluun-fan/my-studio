import type { PieceDraft, Point } from "@/types/pattern";

/**
 * A piece drafted `scale` times its size (CLO's Transform Pattern, scale), about its outline's start, so its curves, notches,
 * grain line, label and measured dimensions all scale with it. At 1 the draft itself.
 */
export function scaledDraft(draft: PieceDraft, scale: number): PieceDraft {
  if (scale === 1) return draft;
  const { start } = draft;
  const at = (point: Point): Point => ({ x: start.x + (point.x - start.x) * scale, y: start.y + (point.y - start.y) * scale });
  return {
    ...draft,
    outline: draft.outline.map((segment) => (segment.kind === "cubic" ? { ...segment, c1: at(segment.c1), c2: at(segment.c2), to: at(segment.to) } : { ...segment, to: at(segment.to) })),
    notches: draft.notches.map((notch) => ({ ...notch, at: at(notch.at) })),
    grainline: { from: at(draft.grainline.from), to: at(draft.grainline.to) },
    labelAt: at(draft.labelAt),
    guides: draft.guides?.map((guide) => ({ ...guide, from: at(guide.from), to: at(guide.to) })),
    marks: draft.marks?.map((mark) => ({ ...mark, points: mark.points.map(at) })),
    dimensions: draft.dimensions.map((dimension) => ({ ...dimension, from: at(dimension.from), to: at(dimension.to), value: dimension.value * scale })),
  };
}
