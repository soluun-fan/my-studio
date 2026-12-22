import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { graphicsSchema } from "@/lib/graphics/graphicsSchema";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { decorationGraphic } from "@/lib/prints/decorationGraphic";
import { withPhotoDecorations } from "@/lib/prints/withPhotoDecorations";
import type { GarmentKind } from "@/types/pattern";
import type { DecorationSpot, PhotoDecoration } from "@/types/photoDecoration";

vi.mock("server-only", () => ({}));

const PNG = `data:image/png;base64,${"iVBO".repeat(50)}`;
const chest = (side: 1 | -1): DecorationSpot => ({ region: "front", side: side > 0 ? "left" : "right", acrossCm: side * 9, downShare: 0.25, downCm: 0, widthCm: 7, aspect: 1 });
const sleeve: DecorationSpot = { region: "sleeve", side: "left", acrossCm: 0, downShare: 0, downCm: 10, widthCm: 5, aspect: 0.8 };
const decoration = (spot: DecorationSpot, src = PNG): PhotoDecoration => ({ kind: "applique", spot, src });
const patternOf = (kind: GarmentKind) => draftPattern(applyGarmentKind(DEFAULT_SPEC, kind));

describe("decorations from a photo, placed on the pattern pieces (D-82)", () => {
  it("a tee's chest decoration lies on the front cut on the fold, the wearer's left towards its body and the right past its fold", () => {
    const pattern = patternOf("tee"), front = pattern.pieces.find(({ id }) => id === "front")!;
    const left = decorationGraphic(pattern, decoration(chest(1)), "A")!, right = decorationGraphic(pattern, decoration(chest(-1)), "A")!;
    expect(left.piece).toBe("front");
    expect(left.x).toBeCloseTo(9, 5);
    expect(right.x).toBeCloseTo(-9, 5);
    expect(left.side).toBeUndefined();
    expect(left.y).toBeCloseTo(front.bounds.minY + 0.25 * (front.bounds.maxY - front.bounds.minY), 5);
    expect(left.width).toBe(7);
    expect(left.decoration).toEqual({ kind: "applique" });
  });

  it("a sleeve's lies on the sleeve's front half, as far below the cap as down the arm, on the wearer's side only", () => {
    const pattern = patternOf("tee"), piece = pattern.pieces.find(({ id }) => id === "sleeve")!;
    const placed = decorationGraphic(pattern, decoration(sleeve), "A")!;
    expect(placed.piece).toBe("sleeve");
    expect(placed.side).toBe("left");
    expect(placed.x).toBeGreaterThan((piece.bounds.minX + piece.bounds.maxX) / 2);
    expect(placed.y).toBeGreaterThan(piece.bounds.minY);
    expect(placed.y).toBeLessThanOrEqual(piece.bounds.maxY - (5 * 0.8) / 2 + 1e-9);
  });

  it("a jacket's front is one of a pair: the wearer's side is kept and the decoration lies off its centre front", () => {
    const pattern = patternOf("jacket"), front = pattern.pieces.find(({ id }) => id === "front")!;
    const right = decorationGraphic(pattern, decoration(chest(-1)), "A")!;
    expect(right.piece).toBe("front");
    expect(right.side).toBe("right");
    expect(right.x).toBeCloseTo(front.bounds.minX + 9, 5);
  });

  it("a skirt's goes on its front; a sleeveless dress has no sleeve for one; a deel takes it on its body", () => {
    expect(decorationGraphic(patternOf("skirt"), decoration(chest(1)), "A")?.piece).toBe("skirtFront");
    expect(decorationGraphic(patternOf("dress"), decoration(sleeve), "A")).toBeNull();
    expect(decorationGraphic(patternOf("deel"), decoration(chest(1)), "A")?.piece).toBe("deelBody");
  });

  it("joins the design's graphics with fresh ids, never twice, no ceiling of six (only the design's safety bound), and is kept by the saved design's check", () => {
    const spec = applyGarmentKind(DEFAULT_SPEC, "tee"), pattern = draftPattern(spec);
    const once = withPhotoDecorations(spec, pattern, [decoration(chest(1)), decoration(sleeve, `${PNG}A`)], (kind) => `${kind}!`);
    expect(once.graphics?.map(({ id }) => id)).toEqual(["graphic-1", "graphic-2"]);
    expect(once.graphics?.[0].name).toBe("applique!");
    expect(withPhotoDecorations(once, pattern, [decoration(chest(1))], String)).toBe(once);
    const many = withPhotoDecorations(spec, pattern, Array.from({ length: 9 }, (_, k) => decoration(chest(1), `${PNG}${"A".repeat(k)}`)), String);
    expect(many.graphics).toHaveLength(9);
    const runaway = withPhotoDecorations(spec, pattern, Array.from({ length: GRAPHIC.most + 3 }, (_, k) => decoration(chest(1), `${PNG}${"A".repeat(k)}`)), String);
    expect(runaway.graphics).toHaveLength(GRAPHIC.most);
    expect(graphicsSchema.safeParse(JSON.parse(JSON.stringify(runaway.graphics))).success).toBe(true);
    const saved = graphicsSchema.parse(JSON.parse(JSON.stringify(once.graphics)));
    expect(saved[1].side).toBe("left");
    expect(saved[0].decoration).toEqual({ kind: "applique" });
  });

  it("a bow on the front is made for real, a tied bow at the spot in the colour seen, once; on a jacket it stays a picture", () => {
    const spec = applyGarmentKind(DEFAULT_SPEC, "tee"), pattern = draftPattern(spec);
    const bow: PhotoDecoration = { kind: "bow", spot: { ...chest(1), widthCm: 10, aspect: 0.6 }, src: PNG, hex: "#112233" };
    const made = withPhotoDecorations(spec, pattern, [bow], String);
    const part = made.addedParts?.at(-1);
    expect(part).toMatchObject({ kind: "patch", look: "bow", on: "front", source: "photo", width: 10, depth: 6 });
    const reach = pattern.pieces.find(({ id }) => id === "front")!.bounds.maxX;
    expect(part?.kind === "patch" && part.at.x).toBeCloseTo(0.5 + 9 / (2 * reach), 5);
    expect(made.prints?.pieces?.[part!.id]).toEqual({ hex: "#112233" });
    expect(made.graphics).toBeUndefined();
    expect(withPhotoDecorations(made, pattern, [{ ...bow, src: `${PNG}B` }], String)).toBe(made);
    const jacket = applyGarmentKind(DEFAULT_SPEC, "jacket");
    const onJacket = withPhotoDecorations(jacket, draftPattern(jacket), [bow], String);
    expect(onJacket.addedParts).toBeUndefined();
    expect(onJacket.graphics?.[0].decoration).toEqual({ kind: "bow" });
  });
});
