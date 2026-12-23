import { expect, it } from "vitest";
import { buttonsSewn } from "@/app/(main)/studio/_features/buttonsSewn";
import { stitchProgress } from "@/app/(main)/studio/_features/stitchProgress";

// Owner, 2026-12-23: the needle and the machine's sound start and stop together; each button snaps as it is done up.
it("starts a seam's needle once the thread is pulled through, and runs it to the end", () => {
  expect(stitchProgress(0.05, "slow")).toBe(0);
  expect(stitchProgress(1, "fast")).toBe(1);
  expect(stitchProgress(0.5, "buttons")).toBe(0.5);
  expect(stitchProgress(0.56, "slow")).toBeCloseTo(0.5, 2);
});

it("does the buttons up one after another, the last before the step ends", () => {
  expect(Math.floor(buttonsSewn(0.2, 3))).toBe(0);
  expect(Math.floor(buttonsSewn(0.35, 3))).toBe(1);
  expect(Math.floor(buttonsSewn(0.95, 3))).toBe(3);
});
