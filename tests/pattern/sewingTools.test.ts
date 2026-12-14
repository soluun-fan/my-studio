import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, GARMENT_KINDS } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { patternSeamPairs } from "@/lib/pattern/patternSeamPairs";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { savedDesignSchema } from "@/app/(main)/studio/_features/savedDesignSchema";

const mannequin = buildMannequin(wearerOf(DEFAULT_SPEC, { kind: "body", gender: "male", display: "full", pose: "relaxed" }));
describe("sewing inspection", () => {
  it.each(GARMENT_KINDS)("matches every %s design seam, including mirrored copies and bands", (kind) => {
    const spec = applyGarmentKind(DEFAULT_SPEC, kind), pattern = draftPattern(spec);
    const pairs = patternSeamPairs(pattern);
    const canonical = (seam: { a: [string, string]; b: [string, string] }) => JSON.stringify(seam);
    expect(pairs.map(({ seam }) => canonical(seam)).sort()).toEqual(designGarment(spec, pattern, mannequin).seams.map(canonical).sort());
    expect(pairs.every(({ a, b }) => a.length > 0 && b.length > 0 && a.points.every((p) => Number.isFinite(p.x + p.y)))).toBe(true);
  });
  it("keeps internal lines in cm and accepts old saves", () => {
    const old = { spec: DEFAULT_SPEC, fabricHex: null };
    expect(savedDesignSchema.parse(old).internalLines).toBeUndefined();
    const internalLines = [{ id: "line", pieceId: "front", from: { x: 5, y: 12 }, to: { x: 10, y: 18 } }];
    expect(savedDesignSchema.parse({ ...old, internalLines }).internalLines).toEqual(internalLines);
    expect(savedDesignSchema.safeParse({ ...old, internalLines: [{ ...internalLines[0], from: { x: Infinity, y: 0 } }] }).success).toBe(false);
  });
});
