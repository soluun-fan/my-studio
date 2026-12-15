import { describe, expect, it } from "vitest";
import { mirroredShape } from "@/app/(main)/studio/_features/mirroredShape";
import type { OutlineSegment, Point } from "@/types/pattern";

const square: { start: Point; outline: OutlineSegment[] } = {
  start: { x: 0, y: 0 },
  outline: [
    { kind: "line", to: { x: 10, y: 0 } },
    { kind: "cubic", c1: { x: 12, y: 3 }, c2: { x: 12, y: 7 }, to: { x: 10, y: 10 } },
    { kind: "line", to: { x: 0, y: 10 } },
    { kind: "line", to: { x: 0, y: 0 } },
  ],
};
/** Twice the signed area of the corners: its sign says which way round the outline runs. */
const turn = ({ start, outline }: typeof square) => {
  const points = [start, ...outline.map((segment) => segment.to)];
  return points.slice(1).reduce((sum, point, k) => sum + points[k].x * point.y - point.x * points[k].y, 0);
};

describe("piece clipboard (A8): mirror paste", () => {
  it("mirrors left to right and keeps the outline running the same way round", () => {
    const mirrored = mirroredShape(square);
    expect(Math.sign(turn(mirrored))).toBe(Math.sign(turn(square)));
    const xs = [mirrored.start, ...mirrored.outline.map((segment) => segment.to)].map(({ x }) => x);
    expect(Math.max(...xs)).toBe(0);
    expect(Math.min(...xs)).toBe(-10);
    expect(mirrored.outline.at(-1)?.to).toEqual(mirrored.start);
  });
  it("swaps a curve's handles so it bulges the mirrored way", () => {
    const curve = mirroredShape(square).outline.find((segment) => segment.kind === "cubic");
    expect(curve).toEqual({ kind: "cubic", c1: { x: -12, y: 7 }, c2: { x: -12, y: 3 }, to: { x: -10, y: 0 } });
  });
});
