import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { draftDeel } from "@/lib/deel/draftDeel";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftDeelPattern } from "@/lib/pattern/draftDeelPattern";
import type { Point } from "@/types/pattern";

// D-74: knot buttons and loops (DT9 p.28) where the owner chose (a reference poster, 2026-12-22).
const DEEL = applyGarmentKind(DEFAULT_SPEC, "deel");
const draft = draftDeel(deelInputOf(DEEL));
const pieces = draftDeelPattern(DEEL).pieces;
const piece = (id: string) => pieces.find((p) => p.id === id)!;
const centres = (guides: { from: Point; to: Point }[]) => guides.filter((_, i) => i % 2 === 0).map(({ from, to }) => ({ x: (from.x + to.x) / 2, y: from.y }));
const inside = ({ x, y }: Point, polygon: Point[]) =>
  polygon.reduce((isIn, a, i) => { const b = polygon[(i + 1) % polygon.length]; return (a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !isIn : isIn; }, false);

describe("the deel's knot buttons and loops (D-74)", () => {
  it("cuts a button strip and a loop strip per button, the loop's 0.9 cm longer (DT9 p.28: 0.8–1)", () => {
    const [button, loop] = [piece("deelButtonStrip"), piece("deelLoopStrip")];
    expect(button.copies).toBe(6);
    expect(loop.copies).toBe(6);
    expect(loop.bounds.maxX - loop.bounds.minX).toBeCloseTo(11 + 0.9, 5);
    expect(button.bounds.maxX - button.bounds.minX).toBeGreaterThan(11);
  });

  it("marks four buttons on the body: at the neck end of the энгэр, under the arm (C2) and two down the side 10 cm apart", () => {
    const marks = centres(piece("deelBody").guides!.filter(({ mark }) => mark === "button"));
    expect(marks).toHaveLength(4);
    const C2 = { x: draft.points.C2.x / 10, y: draft.points.C2.y / 10 };
    expect(Math.hypot(marks[1].x - C2.x, marks[1].y - C2.y)).toBeLessThan(1e-6);
    expect(marks[2].y).toBeCloseTo(draft.waistY / 10, 5);
    expect(marks[3].y - marks[2].y).toBeCloseTo(10, 5);
    const quarter = draft.outline.map(({ x, y }) => ({ x: x / 10, y: y / 10 }));
    // The side marks lie on the side seam: just inside the block a hair in from it, just outside a hair out.
    for (const mark of marks.slice(2)) {
      expect(inside({ x: mark.x - 0.05, y: mark.y }, quarter)).toBe(true);
      expect(inside({ x: mark.x + 0.05, y: mark.y }, quarter)).toBe(false);
    }
  });

  it("marks two buttons on the collar's front end, inside the collar", () => {
    const marks = centres(piece("deelCollar").guides!), outline = draft.collar.outline.map(({ x, y }) => ({ x: x / 10, y: y / 10 }));
    expect(marks).toHaveLength(2);
    for (const mark of marks) expect(inside(mark, outline)).toBe(true);
  });
});
