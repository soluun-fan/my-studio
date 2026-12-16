import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { solveHinge } from "@/lib/drape/solveHinge";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { DrapeRequest } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "silk", mannequin: FORM };

/** Share of hinges folded more than 0.5 rad (about 30°) in a settled garment. */
function sharpShare(tuning?: DrapeRequest["tuning"]) {
  const { positions: p, state: { hinges: { a, b, c, d } } } = settleGarment({ ...request, tuning });
  expect(p.every(Number.isFinite)).toBe(true);
  const at = (i: number) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
  const sub = (x: number[], y: number[]) => x.map((value, k) => value - y[k]);
  const cross = (x: number[], y: number[]) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  let sharp = 0;
  for (let h = 0; h < a.length; h++) {
    const n1 = cross(sub(at(c[h]), at(a[h])), sub(at(c[h]), at(b[h]))), n2 = cross(sub(at(d[h]), at(b[h])), sub(at(d[h]), at(a[h])));
    const cos = n1.reduce((sum, value, k) => sum + value * n2[k], 0) / (Math.hypot(...n1) * Math.hypot(...n2) || 1);
    if (Math.acos(Math.max(-1, Math.min(1, cos))) > 0.5) sharp++;
  }
  return sharp / a.length;
}

describe("Buckling (plan J3)", () => {
  // A hinge folded 40° (two triangles over edge ab), the far corner free to move.
  const folded = () => Float64Array.of(0, 0, 0, 1, 0, 0, 0.5, 1, 0, 0.5, -Math.cos(0.7), Math.sin(0.7));
  const mass = Float64Array.of(0, 0, 0, 1);

  it("without buckling a hinge solves exactly as before", () => {
    const before = folded(), after = folded();
    solveHinge(before, mass, 0, 1, 2, 3, 0.5);
    solveHinge(after, mass, 0, 1, 2, 3, 0.5, 0, 0, 1);
    expect(Array.from(after)).toEqual(Array.from(before));
  });

  it("a buckled hinge pushes back less: the fold opens less in one step", () => {
    const stiff = folded(), buckled = folded();
    solveHinge(stiff, mass, 0, 1, 2, 3, 0.5);
    solveHinge(buckled, mass, 0, 1, 2, 3, 0.5, 0, 0, 0.1);
    const moved = (p: Float64Array) => Math.hypot(p[9] - folded()[9], p[10] - folded()[10], p[11] - folded()[11]);
    expect(moved(buckled)).toBeLessThan(moved(stiff));
  });

  it("is checked in the drape request", () => {
    expect(fabricTuningSchema.safeParse({ bucklingRatio: 0.2 }).success).toBe(true);
    expect(fabricTuningSchema.safeParse({ bucklingRatio: 0 }).success).toBe(false);
  });

  it("silk that buckles settles with more sharp folds (measured 3.0 % → 5.6 % of hinges past 30°)", () => {
    expect(sharpShare({ bucklingRatio: 0.1 }) - sharpShare()).toBeGreaterThan(0.01);
  }, 600_000);
});
