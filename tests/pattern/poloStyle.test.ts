import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";

// Photo plan E1: the polo (D-49) as the studio offers it, links it, reads it from a photo and tells how to sew it.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READING: TeePhotoReading = {
  garment: "tee", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("short"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("medium"), fabric: seen("jersey"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("knit"), clothWeight: seen("medium"), clothDrape: seen("soft"), clothSheen: seen("matt"), clothStretch: seen("some"), clothSurface: seen("smooth"),
  print: seen("plain"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: ["collar"],
};
const POLO: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "polo" } };

describe("the sleeve a photo shows (E1)", () => {
  const styleOf = (more: Partial<TeePhotoReading>) => readingToSpec({ ...READING, ...more }, DEFAULT_SPEC).style;

  it("opens in the sleeve style seen, the plain one when only guessed", () => {
    for (const style of ["puff", "raglan", "bell", "bishop", "dropShoulder"] as const) expect(styleOf({ sleeveStyle: seen(style) }).sleeveStyle).toBe(style);
    expect(styleOf({ sleeveStyle: seen("setIn") }).sleeveStyle).toBeUndefined();
    expect(styleOf({ sleeveStyle: { value: "puff", confidence: "low", source: "guessed" } }).sleeveStyle).toBeUndefined();
  });

  it("puts rib cuffs on long sleeves that show them, and no longer lists them as not drafted", () => {
    expect(styleOf({ sleeve: seen("long"), details: ["cuffs"] }).hasCuffs).toBe(true);
    expect(styleOf({ sleeve: seen("short"), details: ["cuffs"] }).hasCuffs).toBeUndefined();
    expect(undraftedDetailsOf("tee", ["cuffs"])).toEqual([]);
    expect(undraftedDetailsOf("dress", ["cuffs"])).toEqual(["cuffs"]);
  });
});

describe("the polo in the studio", () => {
  it("opens from a tee photo that shows a collar, and no longer lists the collar as not drafted", () => {
    expect(readingToSpec(READING, DEFAULT_SPEC).style.collar).toBe("polo");
    expect(readingToSpec({ ...READING, collar: seen("shirt") }, DEFAULT_SPEC).style.collar).toBe("shirt");
    expect(readingToSpec({ ...READING, collar: seen("mandarin"), details: [] }, DEFAULT_SPEC).style.collar).toBe("mandarin");
    expect(readingToSpec({ ...READING, collar: seen("henley"), details: [] }, DEFAULT_SPEC).style.collar).toBe("henley");
    expect(readingToSpec({ ...READING, details: ["zip"] }, DEFAULT_SPEC).style).toMatchObject({ collar: "mandarin", closure: "zip" });
    expect(readingToSpec({ ...READING, details: ["pockets"] }, DEFAULT_SPEC).style.hasPocket).toBe(true);
    expect(readingToSpec(READING, { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, hasPocket: true } }).style.hasPocket).toBeUndefined();
    expect(readingToSpec({ ...READING, collar: seen("polo"), details: ["zip"] }, DEFAULT_SPEC).style).toMatchObject({ collar: "polo", closure: "zip" });
    expect(readingToSpec(READING, { ...POLO, style: { ...POLO.style, closure: "zip" } }).style.closure).toBeUndefined();
    expect(readingToSpec({ ...READING, details: [] }, POLO).style.collar).toBeUndefined();
    expect(undraftedDetailsOf("tee", ["collar", "hood", "pleats"])).toEqual(["pleats"]);
    expect(undraftedDetailsOf("dress", ["collar"])).toEqual(["collar"]);
  });

  it("keeps its collar through a studio link, on a tee only", () => {
    const params = (spec: GarmentSpec) => Object.fromEntries(new URLSearchParams(studioSpecHref(spec).split("?")[1]));
    expect(readSpecParams(params(POLO))?.style.collar).toBe("polo");
    expect(readSpecParams(params(DEFAULT_SPEC))?.style.collar).toBeUndefined();
    const zipped = { ...POLO, style: { ...POLO.style, closure: "zip" as const } };
    expect(readSpecParams(params(zipped))?.style).toMatchObject({ collar: "polo", closure: "zip" });
    const pocketed = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, hasPocket: true } };
    expect(readSpecParams(params(pocketed))?.style.hasPocket).toBe(true);
    expect(readSpecParams({ ...params(POLO), garment: "dress" })?.style.collar).toBeUndefined();
    expect(readSpecParams({ ...params(POLO), collar: "cape" })).toBeUndefined();
  });

  it("passes the neck checks: the collar is the whole neckline and the placket opens over the head", () => {
    const checks = patternChecks(draftPattern(POLO), "poplin");
    expect(checks.isNeckOpeningOk).toBe(true);
    expect(patternChecks(draftPattern(POLO), "jersey").isBandOk).toBe(true);
  });

  it("is sewn with a placket and a collar in place of the neckband, in both languages", () => {
    for (const text of [en, mn]) {
      const titles = buildSewingSteps(POLO, text, "halfFold").map(({ title }) => title);
      expect(titles).toContain(text.steps.placket.title);
      expect(titles).toContain(text.steps.poloCollar.title);
      expect(titles).not.toContain(text.steps.crew.title);
      expect(buildSewingSteps(POLO, text, "halfFold")[0].detail).toContain(text === en ? "PLACKET" : "ТОВЧНЫ ТУУЗ");
    }
  });
});
