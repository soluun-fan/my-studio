import { describe, expect, it } from "vitest";
import { followOutline } from "@/lib/sewing/followOutline";
import type { OutlineSegment } from "@/types/pattern";

/** A 30 × 40 cm rectangle, and the same with a point added on its top edge at x = 10. */
const START = { x: 0, y: 0 };
const PLAIN: OutlineSegment[] = [{ kind: "line", to: { x: 30, y: 0 } }, { kind: "line", to: { x: 30, y: 40 } }, { kind: "line", to: { x: 0, y: 40 } }, { kind: "line", to: { x: 0, y: 0 } }];
const SPLIT: OutlineSegment[] = [{ kind: "line", to: { x: 10, y: 0 } }, ...PLAIN];

describe("seam ends follow points added and removed (C1)", () => {
  it("a point added on the edge: ends keep their places, on the new segments", () => {
    const before = { start: START, outline: PLAIN }, after = { start: START, outline: SPLIT };
    expect(followOutline({ segment: 0, at: 0.25 }, before, after)).toEqual({ segment: 0, at: 0.75 });
    const end = followOutline({ segment: 0, at: 0.75 }, before, after);
    expect(end.segment).toBe(1);
    expect(end.at).toBeCloseTo(0.625, 6);
    const right = followOutline({ segment: 1, at: 0.5 }, before, after);
    expect(right).toEqual({ segment: 2, at: 0.5 });
  });

  it("the point removed again: back where they were, near corners too", () => {
    const before = { start: START, outline: SPLIT }, after = { start: START, outline: PLAIN };
    const back = followOutline({ segment: 1, at: 0.625 }, before, after);
    expect(back.segment).toBe(0);
    expect(back.at).toBeCloseTo(0.75, 6);
    expect(followOutline({ segment: 2, at: 0.01 }, before, after).at).toBeCloseTo(0.01, 6);
  });

  it("an edge dragged or bent (same segments) keeps the place as a share of its edge", () => {
    const bent: OutlineSegment[] = [{ kind: "cubic", c1: { x: 10, y: -5 }, c2: { x: 20, y: -5 }, to: { x: 30, y: 0 } }, ...PLAIN.slice(1)];
    expect(followOutline({ segment: 0, at: 0.3 }, { start: START, outline: PLAIN }, { start: START, outline: bent })).toEqual({ segment: 0, at: 0.3 });
  });
});

describe("hand-sewn seams through real outline edits (C1)", () => {
  it("adding a point on a sewn edge of a drawn piece, then removing it, keeps the seam on the same stretch of cloth", async () => {
    const { DEFAULT_SPEC } = await import("@/lib/constants");
    const { boxOutline } = await import("@/lib/pattern/boxOutline");
    const { draftPattern } = await import("@/lib/pattern/draftPattern");
    const { addedPointPlaced } = await import("@/lib/pattern/addedPointPlaced");
    const { addedPointRemoved } = await import("@/lib/pattern/addedPointRemoved");
    const { pointOnOutline } = await import("@/lib/sewing/pointOnOutline");
    const { partKeyAt } = await import("@/app/(main)/studio/_features/partKeyAt");
    const { withPieceOutlineEdits } = await import("@/app/(main)/studio/_features/withPieceOutlineEdits");
    const { withSeamsFollowed } = await import("@/app/(main)/studio/_features/withSeamsFollowed");
    const box = boxOutline("rectangle", { x: 200, y: 10 }, 30, 20);
    const free = { id: "free-1" as const, cut: "single" as const, grainAngle: 0, allowance: 1, name: "Panel", ...box };
    const side = { piece: "free-1" as const, from: { segment: 0, at: 0.2 }, to: { segment: 0, at: 0.8 } };
    const spec = { ...DEFAULT_SPEC, freePieces: [free], seams: { added: [{ id: "user-1", a: [side], b: [{ ...side, from: { segment: 2, at: 0.2 }, to: { segment: 2, at: 0.8 } }], from: "user" as const }], removed: [] } };
    const ends = (each: typeof spec) => {
      const drawn = draftPattern(each).pieces.find(({ id }) => id === "free-1")!;
      const [{ from, to }] = each.seams.added[0].a;
      return [pointOnOutline(drawn.start, drawn.outline, from), pointOnOutline(drawn.start, drawn.outline, to)];
    };
    const base = draftPattern(spec).pieces.find(({ id }) => id === "free-1")!;
    const added = withSeamsFollowed(spec, withPieceOutlineEdits(spec, "free-1", addedPointPlaced(base, undefined, partKeyAt(base, 0), 0.5)) as typeof spec);
    expect(draftPattern(added).pieces.find(({ id }) => id === "free-1")!.outline.length).toBe(5);
    const [a0, a1] = ends(spec), [b0, b1] = ends(added);
    expect(Math.hypot(a0!.x - b0!.x, a0!.y - b0!.y)).toBeLessThan(1e-6);
    expect(Math.hypot(a1!.x - b1!.x, a1!.y - b1!.y)).toBeLessThan(1e-6);
    const name = `${Object.keys(added.outlineEdits?.["free-1"]?.added ?? {})[0]}+0`;
    const removed = withSeamsFollowed(added, withPieceOutlineEdits(added, "free-1", addedPointRemoved(added.outlineEdits?.["free-1"], name)) as typeof spec);
    const [c0, c1] = ends(removed);
    expect(Math.hypot(a0!.x - c0!.x, a0!.y - c0!.y)).toBeLessThan(1e-6);
    expect(Math.hypot(a1!.x - c1!.x, a1!.y - c1!.y)).toBeLessThan(1e-6);
  });
});
