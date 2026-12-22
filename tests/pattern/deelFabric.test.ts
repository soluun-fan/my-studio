import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { markerCopies } from "@/lib/marker/markerCopies";
import { layMarker } from "@/lib/marker/layMarker";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { foldLinesOf } from "@/lib/pattern/foldLinesOf";

// Seamstress review 2026-12-23: the deel's quarter is cut on cloth folded in four, but the fabric needed and the marker opened its
// centre fold only, so the estimate bought half the length the body takes (1.6 m for a 123 cm quarter).
const deel = draftPattern(applyGarmentKind(DEFAULT_SPEC, "deel"));
const body = deel.pieces.find((piece) => piece.id === "deelBody")!;
const height = body.bounds.maxY - body.bounds.minY;

describe("the deel's body folded in four", () => {
  it("has two folds: its centre along the grain, its shoulder across", () => {
    expect(foldLinesOf(body).map((fold) => fold.isAcrossGrain).sort()).toEqual([false, true]);
  });

  it("takes at least twice its quarter's length of cloth", () => {
    expect(estimateYardage(deel).lengthCm).toBeGreaterThanOrEqual(2 * height * 1.1);
  });

  it("is opened out over both folds on the marker: four quarters, the whole body", () => {
    const [copy] = markerCopies([body], { widthCm: 200 });
    expect(copy.polygons).toHaveLength(4);
    const marker = layMarker([body], { widthCm: 200, cellCm: 2 });
    expect(marker.unplaced).toEqual([]);
    expect(marker.lengthCm).toBeGreaterThanOrEqual(2 * height - 0.5);
  });

  it("a tee's front still opens over its one fold", () => {
    const front = draftPattern(DEFAULT_SPEC).pieces.find((piece) => piece.id === "front")!;
    expect(foldLinesOf(front)).toHaveLength(1);
    expect(markerCopies([front], { widthCm: 150 })[0].polygons).toHaveLength(2);
  });
});
