import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { sewingText } from "@/lib/i18n/en/sewingText";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { GarmentSpec } from "@/types/pattern";

// Side-seam pockets on a skirt (D-64): HJA p.439's pocket-in-one, docs/drafting/pockets.md §2.
const SKIRT = applyGarmentKind(DEFAULT_SPEC, "skirt");
const POCKETED: GarmentSpec = { ...SKIRT, style: { ...SKIRT.style, sidePockets: true } };
const panelsOf = (spec: GarmentSpec) => draftPattern(spec).pieces.filter(({ id }) => id === "skirtFront" || id === "skirtBack");

describe("side-seam pockets on a skirt", () => {
  it("cuts the same bag in one with front and back: out from the side seam, 30.5 cm deep from the waist, 12.7 cm at its widest", () => {
    expect(specSchema.safeParse(POCKETED).success).toBe(true);
    const plain = panelsOf(SKIRT), pocketed = panelsOf(POCKETED);
    pocketed.forEach((panel, k) => {
      const waistCorner = plain[k].outline[0].to, hip = plain[k].outline[1].to;
      const length = Math.hypot(hip.x - waistCorner.x, hip.y - waistCorner.y);
      // Distance square out from the side seam (waist to hip), as the book measures it.
      const fromSeam = ({ x, y }: { x: number; y: number }) => ((x - waistCorner.x) * (hip.y - waistCorner.y) - (y - waistCorner.y) * (hip.x - waistCorner.x)) / length;
      const bag = flattenOutline(panel.start, panel.outline).points.filter(({ y }) => y > 0.01 && y < 30.6);
      const out = Math.max(...bag.map(fromSeam));
      expect(panel.outline.filter(({ edge }) => edge === "pocket")).toHaveLength(3);
      expect(out).toBeGreaterThan(12.6);
      expect(out).toBeLessThan(13.5);
      expect(Math.max(...bag.filter((point) => fromSeam(point) > 1).map(({ y }) => y))).toBeLessThan(30.6);
      // The stitching line and the two entry marks are drawn inside the bag.
      expect(panel.guides!.length).toBeGreaterThanOrEqual(3);
    });
    expect(pocketed[0].outline.map(({ to }) => to)).toEqual(pocketed[1].outline.map(({ to }) => to));
  });

  it("asks for more fabric, changes the side-seam step, and leaves the 3D skirt exactly as without pockets", () => {
    expect(estimateYardage(draftPattern(POCKETED)).lengthCm).toBeGreaterThanOrEqual(estimateYardage(draftPattern(SKIRT)).lengthCm);
    const steps = buildSewingSteps(POCKETED, sewingText, "halfFold").map(({ title }) => title);
    expect(steps[1]).toBe(sewingText.trims.sidePockets.title);
    expect(steps).toHaveLength(buildSewingSteps(SKIRT, sewingText, "halfFold").length);
    const wearer = wearerOf(SKIRT, { kind: "form", gender: "female", display: "torso", pose: "relaxed" });
    expect(Array.from(sewnGarmentOf(POCKETED, wearer).loose)).toEqual(Array.from(sewnGarmentOf(SKIRT, wearer).loose));
  });

  it("leaves a skirt too short for the bag as drafted", () => {
    const mini: GarmentSpec = { ...POCKETED, measurements: { ...POCKETED.measurements, length: 28 } };
    expect(panelsOf(mini).every(({ outline }) => !outline.some(({ edge }) => edge === "pocket"))).toBe(true);
  });
});
