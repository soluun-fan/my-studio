import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import type { TeePhotoReading } from "@/types/ai";

// D-60: photos of jackets open as the casual jacket, in the closest form it is drafted in.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const read = (collar: TeePhotoReading["collar"]["value"], details: TeePhotoReading["details"], lengthClass: "short" | "medium" | "long" = "medium"): TeePhotoReading => ({
  garment: "jacket", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("long"), bodyLength: seen("regular"),
  collar: seen(collar), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen(lengthClass),
  fabric: seen("denim"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"), clothWeight: seen("heavy"), clothDrape: seen("stiff"),
  clothSheen: seen("matt"), clothStretch: seen("none"), clothSurface: seen("twill"), print: seen("plain"), garmentBox: { left: 200, top: 100, right: 800, bottom: 800 }, details,
});
const BOMBER = read("none", ["zip", "cuffs"], "short"), DENIM = read("shirt", ["collar", "buttons", "pockets", "cuffs"]);
const ZIP_HOODIE = read("none", ["hood", "zip", "pockets"]), BLAZER = read("none", ["lapels", "buttons", "pockets"]), COAT = read("none", ["lapels", "coat_length", "buttons"], "long");

describe("a jacket read from a photo", () => {
  it("opens a bomber, a denim jacket, a zip hoodie and a tailored one as the closest casual jacket", () => {
    for (const reading of [BOMBER, DENIM, ZIP_HOODIE, BLAZER, COAT]) {
      expect(teePhotoReadingSchema.safeParse(reading).success).toBe(true);
      const spec = readingToSpec(reading, DEFAULT_SPEC);
      expect(spec.kind).toBe("jacket");
      expect(specSchema.safeParse(spec).success).toBe(true);
      expect(patternChecks(draftPattern(spec), "denim")).toMatchObject({ isBandOk: true, isNeckOpeningOk: true, goesOverHead: false, isSeamOk: true });
    }
    expect(readingToSpec(BOMBER, DEFAULT_SPEC)).toMatchObject({ style: { closure: "zip", hasCuffs: true }, measurements: { length: 55, sleeve: 58.5 } });
    expect(readingToSpec(DENIM, DEFAULT_SPEC).style).toEqual({ fit: "regular", neckline: "crew", seamAllowance: DEFAULT_SPEC.style.seamAllowance, collar: "shirt", hasPocket: true });
    expect(readingToSpec(ZIP_HOODIE, DEFAULT_SPEC).style).toMatchObject({ collar: "hood", closure: "zip" });
    expect(readingToSpec(ZIP_HOODIE, DEFAULT_SPEC).style.hasPocket).toBeUndefined();
  });

  it("says what it leaves out: lapels, a coat's length, a hoodie's front pocket, a denim jacket's cloth cuffs", () => {
    expect(undraftedDetailsOf("jacket", BOMBER.details)).toEqual([]);
    expect(undraftedDetailsOf("jacket", DENIM.details)).toEqual(["cuffs"]);
    expect(undraftedDetailsOf("jacket", ZIP_HOODIE.details)).toEqual(["pockets"]);
    expect(undraftedDetailsOf("jacket", COAT.details)).toEqual(["lapels", "coat_length"]);
  });

  it("travels in the studio link with its zip, collar, ribs, pocket and sleeve", () => {
    for (const reading of [BOMBER, DENIM, ZIP_HOODIE]) {
      const spec = readingToSpec(reading, DEFAULT_SPEC);
      const back = readSpecParams(Object.fromEntries(new URL(studioSpecHref(spec), "http://x").searchParams));
      expect(JSON.parse(JSON.stringify(back))).toEqual(JSON.parse(JSON.stringify(spec)));
    }
  });

  it("has sewing steps for its closure in both languages, every field filled in", () => {
    for (const text of [en, mn]) for (const reading of [BOMBER, DENIM, ZIP_HOODIE]) {
      const steps = buildSewingSteps(readingToSpec(reading, DEFAULT_SPEC), text, "halfFold");
      const isZip = reading !== DENIM;
      expect(steps.map(({ title }) => title)).toContain(isZip ? text.jacketSteps.zip.title : text.jacketSteps.straps.title);
      for (const { detail } of steps) expect(detail).not.toMatch(/\{\w+\}/);
    }
  });
});
