import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { finishPiece } from "@/lib/pattern/finishPiece";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import type { GarmentSpec } from "@/types/pattern";

const skirtSpec = (): GarmentSpec => {
  const spec = applyGarmentKind(DEFAULT_SPEC, "skirt");
  return { ...spec, style: { ...spec.style, fit: "oversized" } };
};
const front = (spec: GarmentSpec) => draftPattern(spec).pieces.find((piece) => piece.id === "skirtFront")!;

describe("allowances kept on the garment by segment key (plan B6)", () => {
  it("reach the right edge through draftPattern, and leave every other piece exactly as it was", () => {
    const plain = draftPattern(skirtSpec());
    const draft = plain.pieces.find((piece) => piece.id === "skirtFront")!;
    const sideKey = outlineSegments(draft)[2].start.name;
    const spec = { ...skirtSpec(), allowances: { skirtFront: { [sideKey]: { width: 1.5, corner: "turnedBack" as const } } } };
    const set = draftPattern(spec);
    expect(set.pieces.find((piece) => piece.id === "skirtFront")!.cutPoints).toEqual(finishPiece(draft, 1, { 2: { width: 1.5, corner: "turnedBack" } }).cutPoints);
    for (const piece of set.pieces.filter((one) => one.id !== "skirtFront")) expect(piece).toEqual(plain.pieces.find((one) => one.id === piece.id));
  });

  it("hold when a point is added on that edge: both parts take the width, the corner stays at the edge's end", () => {
    const draft = front(skirtSpec());
    const sideKey = outlineSegments(draft)[2].start.name;
    const edited = { ...skirtSpec(), outlineEdits: { skirtFront: { added: { [sideKey]: [{ t: 0.5, by: { x: 0, y: 0 } }] } } } };
    const withPoint = front(edited);
    expect(withPoint.outline.length).toBe(draft.outline.length + 1);
    const set = front({ ...edited, allowances: { skirtFront: { [sideKey]: { width: 1.5, corner: "turnedBack" } } } });
    expect(set.cutPoints).toEqual(finishPiece(withPoint, 1, { 2: { width: 1.5 }, 3: { width: 1.5, corner: "turnedBack" } }).cutPoints);
  });

  it("are checked where a spec comes in: 0–5 cm and the three corner styles only", () => {
    const with_ = (edge: object) => specSchema.safeParse({ ...skirtSpec(), allowances: { skirtFront: { a: edge } } }).success;
    expect(with_({ width: 2, corner: "squared" })).toBe(true);
    expect(with_({ width: 6 })).toBe(false);
    expect(with_({ width: 1, corner: "rounded" })).toBe(false);
  });
});
