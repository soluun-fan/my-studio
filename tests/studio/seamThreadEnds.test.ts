import { describe, expect, it } from "vitest";
import { explodeStep } from "@/app/(main)/studio/_features/explodeStep";
import { seamThreadEnds } from "@/app/(main)/studio/_features/seamThreadEnds";
import type { DrapedPart } from "@/types/drape";
import type { DrapedThread } from "@/types/drapedThread";

/** Only what the threads read: draped points, flat points and the separated view's offset. */
const part = (position: number[], flat: number[], offset: [number, number, number]) => ({ position, flat, offset }) as unknown as DrapedPart;
// Two pieces welded at one point (1, 2, 3); laid flat they sit apart, each moved by its own offset.
const parts = [part([0, 0, 0, 1, 2, 3], [0, 0, 0, 0.5, 0, 0], [-1, 0, 0]), part([1, 2, 3, 9, 9, 9], [0.2, 0, 0, 0, 0, 0], [1, 0, 0])];
const threads: DrapedThread[] = [{ seam: "side", a: [0, 1], b: [1, 0] }];

describe("seam threads in 3D (C3)", () => {
  it("sewn, both ends are the welded point", () => {
    expect(Array.from(seamThreadEnds(parts, threads, 0, new Float32Array(6)))).toEqual([1, 2, 3, 1, 2, 3]);
  });

  it("laid apart, each end is its piece's flat point moved by the piece's offset", () => {
    const ends = Array.from(seamThreadEnds(parts, threads, 1, new Float32Array(6)));
    [-0.5, 0, 0, 1.2, 0, 0].forEach((value, k) => expect(ends[k]).toBeCloseTo(value, 6));
  });

  it("halfway, each end is halfway between, as the piece mesh is drawn then", () => {
    const ends = Array.from(seamThreadEnds(parts, threads, 0.5, new Float32Array(6)));
    [0.25, 1, 1.5, 1.1, 1, 1.5].forEach((value, k) => expect(ends[k]).toBeCloseTo(value, 6));
  });

  it("the easing reaches its goal and stays there, from either side", () => {
    let progress = 0;
    for (let frame = 0; frame < 300; frame++) progress = explodeStep(progress, 1, 1 / 60);
    expect(progress).toBe(1);
    for (let frame = 0; frame < 300; frame++) progress = explodeStep(progress, 0, 1 / 60);
    expect(progress).toBe(0);
  });
});
