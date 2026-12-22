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

// Photo plan E1, hems (D-54): as the studio links them, reads them from a photo and tells how to sew them.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READING: TeePhotoReading = {
  garment: "tee", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("short"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), lengthClass: seen("medium"), fabric: seen("jersey"), clothKind: seen("knit"), clothWeight: seen("medium"), clothDrape: seen("soft"), clothSheen: seen("matt"), clothStretch: seen("some"), clothSurface: seen("smooth"),
  print: seen("plain"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
};
const styled = (style: Partial<StyleOptions>, kind: GarmentSpec["kind"] = "tee"): GarmentSpec => ({ ...DEFAULT_SPEC, kind, style: { ...DEFAULT_SPEC.style, ...style } });
const params = (spec: GarmentSpec) => Object.fromEntries(new URLSearchParams(studioSpecHref(spec).split("?")[1]));

describe("tee hems in the studio", () => {
  it("keep their hem and slits through a studio link, on a tee only; a level, closed hem adds nothing", () => {
    for (const style of [{ hem: "shirttail" }, { hem: "highLow", hasSideSlits: true }, { hasSideSlits: true }] as Partial<StyleOptions>[]) {
      const read = readSpecParams(params(styled(style)))!.style;
      expect({ hem: read.hem, hasSideSlits: read.hasSideSlits }).toEqual({ hem: style.hem, hasSideSlits: style.hasSideSlits });
    }
    expect(params(DEFAULT_SPEC)).not.toHaveProperty("hem");
    expect(params(DEFAULT_SPEC)).not.toHaveProperty("slits");
    expect(readSpecParams({ ...params(styled({ hem: "shirttail" })), garment: "dress" })?.style.hem).toBeUndefined();
    expect(readSpecParams({ ...params(DEFAULT_SPEC), hem: "zigzag" })).toBeUndefined();
  });

  it("open from a tee photo that shows them; a level, closed hem keeps the tee as before", () => {
    expect(readingToSpec({ ...READING, hemShape: seen("shirttail") }, DEFAULT_SPEC).style.hem).toBe("shirttail");
    expect(readingToSpec({ ...READING, hemShape: seen("high_low"), sideSlits: seen("slits") }, DEFAULT_SPEC).style).toMatchObject({ hem: "highLow", hasSideSlits: true });
    const plain = readingToSpec(READING, styled({ hem: "shirttail", hasSideSlits: true })).style;
    expect([plain.hem, plain.hasSideSlits]).toEqual([undefined, undefined]);
  });

  it("tell how to sew the slits and the curved hem, in both languages", () => {
    for (const text of [en, mn]) {
      const titles = buildSewingSteps(styled({ hem: "shirttail", hasSideSlits: true }), text, "halfFold").map(({ title }) => title);
      expect(titles).toContain(text.steps.sidesSlit.title);
      expect(titles).not.toContain(text.steps.sides.title);
      expect(buildSewingSteps(DEFAULT_SPEC, text, "halfFold").map(({ detail }) => detail)).toContain(text.steps.bodyHem.detail);
      expect(buildSewingSteps(styled({ hem: "highLow" }), text, "halfFold").map(({ detail }) => detail)).toContain(text.steps.bodyHemCurved.detail);
    }
  });
});
