import { describe, expect, it } from "vitest";
import { FABRIC_IDS } from "@/lib/cloth/fabricIds";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricId } from "@/types/fabric";
import { cusickDrape } from "./cusickDrape";

/** Every fabric's Cusick drape coefficient, measured once (about a second each). */
const coefficients = new Map<FabricId, number>();
const drapeOf = (fabric: FabricId) => {
  if (!coefficients.has(fabric)) coefficients.set(fabric, cusickDrape(FABRIC_PRESETS[fabric]));
  return coefficients.get(fabric)!;
};

describe("fabric library: physical data", () => {
  it("lists every preset once, in the picker's order", () => {
    expect([...FABRIC_IDS].sort()).toEqual(Object.keys(FABRIC_PRESETS).sort());
  });

  it.each([...FABRIC_IDS])("%s has physical numbers in a cloth's range", (fabric) => {
    const { gsm, bendingLengthCm, weftStiffness, warpStiffness, shearStiffness, weftLimit, warpLimit, damping, construction } = FABRIC_PRESETS[fabric];
    expect(gsm).toBeGreaterThanOrEqual(10);
    expect(gsm).toBeLessThanOrEqual(1200);
    expect(bendingLengthCm).toBeGreaterThan(0.3);
    expect(bendingLengthCm).toBeLessThan(8);
    expect(Math.max(weftStiffness, warpStiffness)).toBeGreaterThan(shearStiffness);
    expect(Math.min(weftLimit, warpLimit)).toBeGreaterThan(1);
    expect(damping).toBeGreaterThan(0);
    // Wovens lock within a few per cent; knits give more, at least one way.
    if (construction === "knit") expect(Math.max(weftLimit, warpLimit)).toBeGreaterThan(1.05);
    if (construction === "woven") expect(Math.max(weftLimit, warpLimit)).toBeLessThanOrEqual(1.06);
  });
});

describe("fabric library: each fabric drapes as its kind does (Cusick drape test, BS 5058)", () => {
  it.each([...FABRIC_IDS])("%s hangs into folds round the support and comes to rest", (fabric) => {
    const coefficient = drapeOf(fabric);
    expect(Number.isFinite(coefficient)).toBe(true);
    expect(coefficient).toBeGreaterThan(0.1);
    expect(coefficient).toBeLessThan(1);
  }, 60000);

  // Pairs whose order the measured data sets (Luible 2008); chiffon at 15 g/m² is stiff for its weight and drapes less than
  // georgette (a published Cusick coefficient for chiffon is 55 %, ITAA proceedings, not read in full).
  it.each([
    ["ribKnit", "jersey"], ["georgette", "chiffon"], ["charmeuse", "suiting"], ["silk", "organza"], ["velvet", "suede"],
    ["georgette", "linen"], ["fleece", "suiting"], ["mesh", "poplin"], ["wool", "denimHeavy"], ["organza", "fauxLeather"],
] as [FabricId, FabricId][])("%s drapes into deeper folds than %s", (softer, stiffer) => {
    expect(drapeOf(softer) + 0.03).toBeLessThan(drapeOf(stiffer));
  }, 120000);
});
