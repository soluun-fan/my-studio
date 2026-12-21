import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { SLEEVE_STYLES } from "@/lib/pattern/sleeveStyles";
import type { Point } from "@/types/pattern";

const inside = (polygon: Point[], { x, y }: Point) =>
  polygon.reduce((isIn, a, k) => {
    const b = polygon[(k + 1) % polygon.length];
    return (a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !isIn : isIn;
  }, false);

// Seamstress review (2026-12-21): a short drop-shoulder or puff sleeve's grainline was 2.5 cm, too short to lay along the selvedge.
describe("sleeve grainline", () => {
  it.each(SLEEVE_STYLES.flatMap((sleeveStyle) => [18, 22, 58].map((sleeve) => ({ sleeveStyle, sleeve }))))("$sleeveStyle, $sleeve cm: inside the sleeve and at least half its height", ({ sleeveStyle, sleeve }) => {
    const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve }, style: { ...DEFAULT_SPEC.style, sleeveStyle } };
    const piece = draftPattern(spec).pieces.find(({ id }) => id === "sleeve")!;
    const { points } = flattenOutline(piece.start, piece.outline);
    const { from, to } = piece.grainline;
    expect(inside(points, from) && inside(points, to)).toBe(true);
    const height = Math.max(...points.map(({ y }) => y)) - Math.min(...points.map(({ y }) => y));
    expect(Math.hypot(to.x - from.x, to.y - from.y)).toBeGreaterThan(0.5 * height);
    expect(Math.abs(to.x - from.x)).toBeLessThan(1e-9);
  });
});
