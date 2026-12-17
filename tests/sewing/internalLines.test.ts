import { describe, expect, it } from "vitest";
import { internalLinesSchema } from "@/lib/pattern/internalLinesSchema";
import { nearestOnLine } from "@/lib/sewing/nearestOnLine";
import { pointOnLine } from "@/lib/sewing/pointOnLine";
import type { InternalLine } from "@/types/internalLines";

const line: InternalLine = { id: "line-1", piece: "front", start: { x: 0, y: 0 }, path: [{ kind: "line", to: { x: 10, y: 0 } }, { kind: "line", to: { x: 10, y: 30 } }], isClosed: false };

describe("internal lines (B4)", () => {
  it("places along a line by length, both ways", () => {
    expect(pointOnLine(line, 0.25)).toEqual({ x: 10, y: 0 });
    expect(pointOnLine(line, 0.5)).toEqual({ x: 10, y: 10 });
    expect(nearestOnLine(line, { x: 12, y: 10 })).toBeCloseTo(0.5, 9);
    expect(nearestOnLine(line, { x: -5, y: -5 })).toBe(0);
  });

  it("the schema takes lines and closed shapes, and refuses an open 'closed' shape or a repeated id", () => {
    expect(internalLinesSchema.safeParse([line]).success).toBe(true);
    expect(internalLinesSchema.safeParse([{ ...line, isClosed: true }]).success).toBe(false);
    expect(internalLinesSchema.safeParse([line, line]).success).toBe(false);
    const square = { ...line, id: "line-2", isClosed: true, path: [...line.path, { kind: "line", to: { x: 0, y: 30 } }, { kind: "line", to: { x: 0, y: 0 } }] };
    expect(internalLinesSchema.safeParse([line, square]).success).toBe(true);
  });
});

describe("drawn internal paths (B4)", () => {
  it("an open line ends at its last point with corner ends; a closed one returns to its start", async () => {
    const { drawnPath } = await import("@/lib/pattern/drawnPath");
    const points = [{ at: { x: 0, y: 0 }, isCurve: true }, { at: { x: 10, y: 5 }, isCurve: true }, { at: { x: 20, y: 0 }, isCurve: true }];
    const open = drawnPath(points, false);
    expect(open.path).toHaveLength(2);
    expect(open.path.at(-1)!.to).toEqual({ x: 20, y: 0 });
    const first = open.path[0];
    expect(first.kind).toBe("cubic");
    if (first.kind === "cubic") { expect(first.c1.x).toBeCloseTo(10 / 3, 9); expect(first.c1.y).toBeCloseTo(5 / 3, 9); }
    const closed = drawnPath(points, true);
    expect(closed.path).toHaveLength(3);
    expect(closed.path.at(-1)!.to).toEqual({ x: 0, y: 0 });
  });
});
