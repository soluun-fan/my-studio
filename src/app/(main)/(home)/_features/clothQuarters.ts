import type { DeelDraft } from "@/types/deel";
import type { Point } from "@/types/pattern";

export type ClothQuarters = {
  /** Front quarter (v ≥ 0): the draft's outline as drawn. */
  front: Point[];
  /** Back quarter (v ≤ 0): the same block turned over the shoulder fold, with the back neck (§2 steps 9/15). */
  back: Point[];
  /** Sewn edges of one quarter: side seam, underarm curve and sleeve underarm (hem and sleeve end stay open). */
  seam: Point[];
  /** Neck opening round the whole garment, starting at З on the right front and ending at З mirrored. */
  neck: Point[];
};

const mirror = (points: Point[]) => points.map((p) => ({ x: -p.x, y: p.y }));
const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/**
 * Re-reads `draftDeel` as the whole cloth of the landing story. Only rearranges the draft's points: the outline is
 * З, B, hem → side seam → underarm → D, A2, front neck (docs/drafting/deel.md §2).
 */
export function clothQuarters(draft: DeelDraft): ClothQuarters {
  const { outline, backNeck, points } = draft;
  const a2 = outline.findIndex((p) => same(p, points.A2));
  const d = outline.findIndex((p) => same(p, points.D));
  const body = outline.slice(1, a2 + 1);
  const frontNeck = [...outline.slice(a2 + 1), outline[0]]; // shoulder → З
  const rightNeck = [...[...frontNeck].reverse(), ...[...backNeck].reverse()]; // З → shoulder → back centre

  return {
    front: outline,
    back: [...body.map((p) => ({ x: p.x, y: -p.y })), ...[...backNeck].reverse()],
    seam: outline.slice(2, d + 1),
    neck: [...rightNeck, ...mirror(rightNeck).reverse()],
  };
}
