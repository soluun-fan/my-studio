import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeAllowanceOf } from "@/app/(main)/studio/_features/edgeAllowanceOf";
import { withEdgeAllowance } from "@/app/(main)/studio/_features/withEdgeAllowance";

const front = (spec = DEFAULT_SPEC) => draftPattern(spec).pieces.find((piece) => piece.id === "front")!;

describe("the studio's seam allowance editor (plan B6)", () => {
  it("shows each edge as finishPiece cuts it: the garment's width, hems 2.5 cm, folds none", () => {
    const piece = front();
    piece.outline.forEach((segment, index) => {
      const view = edgeAllowanceOf(DEFAULT_SPEC, piece, index)!;
      expect(view.isSet).toBe(false);
      expect(view.width).toBe(segment.onFold ? 0 : segment.isHem ? 2.5 : piece.allowance);
      expect(view.kind).toBe(segment.onFold ? "fold" : segment.isHem ? "hem" : "seam");
    });
  });

  it("a width set on one edge changes the cut line and reads back; reset leaves the spec as it was", () => {
    const piece = front(), index = piece.outline.findIndex((segment) => !segment.onFold && !segment.isHem);
    const { key } = edgeAllowanceOf(DEFAULT_SPEC, piece, index)!;
    const wide = withEdgeAllowance(DEFAULT_SPEC, "front", key, { width: 3, corner: "squared" });
    expect(edgeAllowanceOf(wide, front(wide), index)).toMatchObject({ width: 3, corner: "squared", isSet: true });
    expect(front(wide).cutPoints).not.toEqual(piece.cutPoints);
    expect(withEdgeAllowance(wide, "front", key, null)).toEqual(DEFAULT_SPEC);
  });

  it("holds widths to 0–5 cm, as the schema does", () => {
    const { key } = edgeAllowanceOf(DEFAULT_SPEC, front(), 0)!;
    expect(withEdgeAllowance(DEFAULT_SPEC, "front", key, { width: 9 }).allowances?.front?.[key].width).toBe(5);
    expect(withEdgeAllowance(DEFAULT_SPEC, "front", key, { width: -1 }).allowances?.front?.[key].width).toBe(0);
  });

  it("works on every garment's pieces", () => {
    for (const kind of ["tee", "dress", "skirt", "pants"] as const) {
      const spec = applyGarmentKind(DEFAULT_SPEC, kind);
      for (const piece of draftPattern(spec).pieces) piece.outline.forEach((_, index) => expect(edgeAllowanceOf(spec, piece, index)).not.toBeNull());
    }
  });
});
