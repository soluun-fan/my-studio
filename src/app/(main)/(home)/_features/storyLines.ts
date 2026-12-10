import type { DeelDraft } from "@/types/deel";
import type { StoryLine, StoryLineKind } from "@/types/clothStory";
import type { Point } from "@/types/pattern";
import type { ClothQuarters } from "./clothQuarters";
import { displayDepth } from "./displayDepth";

/** Longest straight piece (mm) a line keeps, so it bends with the cloth through a curl. */
const STEP = 14;

/**
 * Every line the story draws on the cloth, in pattern mm, all from the draft: the two fold lines on the loose cloth,
 * the chalked quarter (outline, guides, энгэр), the cut, the sewn seams on all four quarters and the энгэр trim.
 * The trim sits on the wearer's right front (viewer's left), where the outer panel's opening lies.
 */
export function storyLines(draft: DeelDraft, quarters: ClothQuarters, reach: { u: number; v: number }): StoryLine[] {
  const line = (kind: StoryLineKind, points: Point[], closed = false): StoryLine => {
    const ring = closed ? [...points, points[0]] : points;
    const dense: Point[] = [ring[0]];
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = [ring[i - 1], ring[i]];
      const pieces = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / STEP));
      for (let k = 1; k <= pieces; k++) dense.push({ x: a.x + ((b.x - a.x) * k) / pieces, y: a.y + ((b.y - a.y) * k) / pieces });
    }
    return {
      kind,
      closed: false,
      points: dense.map((p) => ({ u: p.x, v: p.y, depth: displayDepth(Math.abs(p.x), Math.abs(p.y), quarters.seam) })),
    };
  };
  const flip = (points: Point[], su: 1 | -1, sv: 1 | -1) => points.map((p) => ({ x: su * p.x, y: sv * p.y }));

  return [
    line("fold", [{ x: 0, y: -reach.v }, { x: 0, y: reach.v }]),
    line("fold", [{ x: -reach.u, y: 0 }, { x: reach.u, y: 0 }]),
    line("chalk", draft.outline, true),
    ...draft.guides.map((guide) => line("chalk", [guide.from, guide.to])),
    line("chalk", draft.enger),
    line("cut", draft.outline, true),
    ...([[1, 1], [-1, 1], [1, -1], [-1, -1]] as const).map(([su, sv]) => line("seam", flip(quarters.seam, su, sv))),
    line("trim", flip(draft.enger, -1, 1)),
  ];
}
