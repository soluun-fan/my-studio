import type { DeelDraft } from "@/types/deel";
import type { PieceGuide, Point } from "@/types/pattern";

/** Half the arms of a button's cross mark, cm. */
const ARM_CM = 0.6;
/** The two side buttons' spacing, cm: the reference poster gives 9–11 (owner, 2026-12-22). */
const SIDE_APART_CM = 10;
/** Where along the энгэр (neck → underarm) the chest button sits: right where the opening leaves the neck. DECISION(D-74). */
const CHEST_SHARE = 0.12;

const cm = ({ x, y }: Point): Point => ({ x: x / 10, y: y / 10 });
const cross = ({ x, y }: Point): PieceGuide[] => [{ from: { x: x - ARM_CM, y }, to: { x: x + ARM_CM, y }, mark: "button" }, { from: { x, y: y - ARM_CM }, to: { x, y: y + ARM_CM }, mark: "button" }];

/** The point `share` of the way along a polyline, by length. */
function along(points: Point[], share: number): Point {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  let left = share * lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) { const t = left / lengths[i]; return { x: points[i].x + (points[i + 1].x - points[i].x) * t, y: points[i].y + (points[i + 1].y - points[i].y) * t }; }
    left -= lengths[i];
  }
  return points.at(-1)!;
}

/** Where the side seam (C2 → hem) is at height `y` (mm). */
function sideAt({ outline, points: { C2, H } }: DeelDraft, y: number): Point {
  const side = outline.filter((p) => p.y >= C2.y && p.y <= H.y && p.x >= C2.x - 1).sort((a, b) => a.y - b.y);
  const k = Math.max(1, side.findIndex((p) => p.y >= y));
  const [a, b] = [side[k - 1] ?? C2, side[k] ?? H];
  return { x: a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1), y };
}

/**
 * Where the deel's knot buttons and loops are sewn (D-74), as cross marks, cm: the owner chose the layout of a reference poster
 * (2026-12-22): two on the collar's front end, one where the энгэр leaves the neck, one under the arm where the opening meets the
 * side seam (C2, as D-32's underarm button) and two down the side from the waist line, 10 cm apart. Not in the books (DT9 p.28 gives
 * only how they are made). `body` on the quarter block, `collar` on the collar half. TODO(pattern-maker): the exact places.
 */
export function deelButtonMarks(draft: DeelDraft): { body: PieceGuide[]; collar: PieceGuide[] } {
  const { C2 } = draft.points;
  const front = Math.max(...draft.collar.outline.map(({ x }) => x)), height = -Math.min(...draft.collar.outline.map(({ y }) => y));
  const body = [along(draft.enger, CHEST_SHARE), C2, sideAt(draft, draft.waistY), sideAt(draft, draft.waistY + SIDE_APART_CM * 10)];
  const collar = [1 / 3, 2 / 3].map((share) => ({ x: front - 10, y: -height * share }));
  return { body: body.map(cm).flatMap(cross), collar: collar.map(cm).flatMap(cross) };
}
