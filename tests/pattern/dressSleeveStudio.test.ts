import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";

// P2.1 (D-57): a dress's sleeves through a studio link, from a photo, and in the sewing steps.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READING: TeePhotoReading = {
  garment: "dress", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeve: seen("long"), sleeveStyle: seen("setIn"), bodyLength: seen("regular"),
  collar: seen("none"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), lengthClass: seen("medium"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), fabric: seen("poplin"), clothKind: seen("woven"), clothWeight: seen("medium"), clothDrape: seen("stiff"), clothSheen: seen("matt"), clothStretch: seen("none"), clothSurface: seen("smooth"),
  print: seen("plain"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
};
const dress = (style: Partial<StyleOptions>): GarmentSpec => ({ ...DEFAULT_SPEC, kind: "dress", measurements: { ...DEFAULT_SPEC.measurements, length: 100 }, style: { ...DEFAULT_SPEC.style, ...style } });
const params = (spec: GarmentSpec) => Object.fromEntries(new URLSearchParams(studioSpecHref(spec).split("?")[1]));

describe("dress sleeves in the studio (P2.1, D-57)", () => {
  it("keep through a studio link, on a dress only; sleeveless adds nothing", () => {
    for (const dressSleeve of ["short", "long"] as const) expect(readSpecParams(params(dress({ dressSleeve })))!.style.dressSleeve).toBe(dressSleeve);
    expect(params(dress({ dressSleeve: "none" }))).not.toHaveProperty("dressSleeve");
    expect(params(dress({}))).not.toHaveProperty("dressSleeve");
    expect(readSpecParams({ ...params(DEFAULT_SPEC), dressSleeve: "long" })?.style.dressSleeve).toBeUndefined();
    expect(readSpecParams({ ...params(dress({})), dressSleeve: "cap" })).toBeUndefined();
  });

  it("open from a photo of a dress with sleeves: short, three-quarter (D-79) and long open as read", () => {
    expect(readingToSpec(READING, DEFAULT_SPEC).style.dressSleeve).toBe("long");
    expect(readingToSpec({ ...READING, sleeve: seen("three_quarter") }, DEFAULT_SPEC).style.dressSleeve).toBe("threeQuarter");
    expect(readingToSpec({ ...READING, sleeve: seen("short") }, DEFAULT_SPEC).style.dressSleeve).toBe("short");
  });

  it("a sleeveless dress, or sleeves only guessed, opens sleeveless as before", () => {
    expect(readingToSpec({ ...READING, details: ["sleeveless"] }, DEFAULT_SPEC).style.dressSleeve).toBeUndefined();
    const guessed = { ...READING, sleeve: { value: "short" as const, confidence: "low" as const, source: "guessed" as const } };
    expect(readingToSpec(guessed, dress({ dressSleeve: "long" })).style.dressSleeve).toBeUndefined();
  });

  it("sets the sleeves in and hems them in place of binding the armholes, in both languages", () => {
    for (const text of [en, mn]) {
      const titles = (style: Partial<StyleOptions>) => buildSewingSteps(dress(style), text, "halfFold").map(({ title }) => title);
      expect(titles({ dressSleeve: "long" })).toContain(text.steps.sleeves.title);
      expect(titles({ dressSleeve: "long" })).not.toContain(text.dressSteps.armholes.title);
      expect(titles({ dressSleeve: "short", skirt: "flared" })).toContain(text.steps.sleeveHemShort.title);
      expect(titles({})).toContain(text.dressSteps.armholes.title);
      expect(titles({ dressSleeve: "long", neckline: "offShoulder" })).not.toContain(text.steps.sleeves.title);
    }
  });
});
