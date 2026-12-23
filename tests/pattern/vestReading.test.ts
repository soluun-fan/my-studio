import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { VEST_FALLBACK_HREF } from "@/lib/photo/vestFallbackHref";
import { photoReview } from "@/lib/photo/photoReview";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import type { TeePhotoReading } from "@/types/ai";

// D-98: a photo of a хантааз (here, as the reader answered the owner's pink brocade one on a hanger) opens the vest.
const seen = <Value>(value: Value, source: "detected" | "guessed" = "detected") => ({ value, confidence: "medium" as const, source });
const read = (lengthSource: "detected" | "guessed", lengthClass: "short" | "medium" | "long" = "short"): TeePhotoReading => ({
  garment: "vest", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("short"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen(lengthClass, lengthSource),
  fabric: seen("satin"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"), clothWeight: seen("medium"), clothDrape: seen("stiff"),
  clothSheen: seen("glossy"), clothStretch: seen("none"), clothSurface: seen("smooth"), print: seen("meander"), garmentBox: { left: 200, top: 250, right: 800, bottom: 780 }, details: ["sleeveless", "buttons", "asymmetric"],
});

describe("a хантааз read from a photo", () => {
  it("is a reading the schema takes", () => {
    expect(teePhotoReadingSchema.safeParse(read("guessed")).success).toBe(true);
  });

  it("opens the vest at its usual 58 cm when the length was only guessed (no body on a hanger), else at the length read", () => {
    expect(readingToSpec(read("guessed"), DEFAULT_SPEC)).toMatchObject({ kind: "vest", measurements: { length: 58, chest: DEFAULT_SPEC.measurements.chest } });
    expect(readingToSpec(read("detected", "long"), DEFAULT_SPEC).measurements.length).toBe(68);
  });

  it("drafts its no sleeves, buttons and lapped front, so none of them is listed as left out", () => {
    expect(undraftedDetailsOf("vest", read("guessed").details)).toEqual([]);
  });

  it("travels to the studio as a vest link, and the fallback link opens one too", () => {
    for (const href of [studioSpecHref(readingToSpec(read("guessed"), DEFAULT_SPEC)), VEST_FALLBACK_HREF]) {
      const spec = readSpecParams(Object.fromEntries(new URLSearchParams(href.split("?")[1])));
      expect(spec?.kind, href).toBe("vest");
      expect(spec?.measurements.length, href).toBe(58);
      expect(draftPattern(spec!).pieces.map(({ id }) => id)).toContain("vestOuterFront");
    }
  });

  it("asks nothing about sleeves", () => {
    expect(photoReview(read("guessed"), "vest", null).items.some(({ field }) => field === "sleeve")).toBe(false);
  });

  it("has sewing steps in both languages, the same number", () => {
    const spec = readingToSpec(read("guessed"), DEFAULT_SPEC);
    const steps = [en, mn].map((text) => buildSewingSteps(spec, text, "halfFold"));
    expect(steps[0].length).toBeGreaterThan(5);
    expect(steps[1]).toHaveLength(steps[0].length);
    for (const step of steps.flat()) expect(step.detail).not.toMatch(/\{sa\}|\{fold\}/);
  });
});
