import { describe, expect, it } from "vitest";
import { measuredSpec } from "@/app/(main)/studio/_features/measuredSpec";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { wizardFields } from "@/app/(main)/studio/_features/wizardFields";
import { DEFAULT_SPEC } from "@/lib/constants";
import { wizardText as english } from "@/lib/i18n/en/wizardText";
import { wizardText as mongolian } from "@/lib/i18n/mn/wizardText";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { hasSleeveLength } from "@/lib/pattern/hasSleeveLength";
import { KIND_MEASURE_QUESTIONS } from "@/lib/pattern/kindMeasureQuestions";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { measurementOf } from "@/lib/pattern/measurementOf";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { GarmentKind, MeasurementKey } from "@/types/pattern";

// «Хэнд зориулах вэ?» asks each garment its own measurements (D-105).
const KINDS = Object.keys(KIND_MEASURE_QUESTIONS) as GarmentKind[];
const asked = (kind: GarmentKind) => [...KIND_MEASURE_QUESTIONS[kind].girths, ...KIND_MEASURE_QUESTIONS[kind].garment];

/** Whether moving one measurement (within the garment's range) changes the drafted pattern. */
function readsMeasurement(kind: GarmentKind, key: MeasurementKey) {
  const spec = applyGarmentKind(DEFAULT_SPEC, kind), shape = JSON.stringify(draftPattern(spec));
  const range = KIND_MEASUREMENT_FIELDS[kind].find((field) => field.key === key) ?? { min: 40, max: 160 };
  return [-12, -6, 6, 12].some((step) => {
    const value = Math.min(range.max, Math.max(range.min, measurementOf(spec.measurements, key) + step));
    return JSON.stringify(draftPattern({ ...spec, measurements: { ...spec.measurements, [key]: value } })) !== shape;
  });
}

describe("measurement questions by garment", () => {
  it("asks a tee its chest, length and sleeve, and a хантааз its chest, shoulder width and length", () => {
    expect(asked("tee")).toEqual(["chest", "length", "sleeve"]);
    expect(asked("vest")).toEqual(["chest", "shoulder", "length"]);
  });

  it("asks only measurements each garment's pattern reads", () => {
    for (const kind of KINDS) for (const key of asked(kind)) expect(readsMeasurement(kind, key), `${kind} ${key}`).toBe(true);
  });

  it("asks a sleeve only of a tee, a deel and a jacket", () => {
    expect(KINDS.filter(hasSleeveLength)).toEqual(["tee", "deel", "jacket"]);
  });

  it("names the questions for the garment and the wearer", () => {
    expect(wizardFields("lengths", "woman", "vest", false).map((field) => field.id)).toEqual(["shoulderWidth", "length"]);
    expect(wizardFields("lengths", "man", "tee", true).map((field) => field.id)).toEqual(["length", "sleeveLong"]);
    expect(wizardFields("lengths", "man", "deel", false).map((field) => field.id)).toEqual(["length", "sleeveDeel"]);
    expect(wizardFields("body", "woman", "skirt", false).map((field) => field.id)).toEqual(["waistWoman", "hip"]);
    expect(wizardFields("body", "man", "vest", false).map((field) => field.id)).toEqual(["chest"]);
    // The хантааз's length range is its own (40–90), not the tee's.
    const vestLength = wizardFields("lengths", "woman", "vest", false)[1];
    expect([vestLength.min, vestLength.max]).toEqual([40, 90]);
  });

  it("has the хантааз's words and a length and tip for every garment in both languages", () => {
    expect(mongolian.garmentLength.vest).toEqual({ label: "Хантаазны урт", where: "Хүзүүний хажуугаас доод зах хүртэл" });
    expect(mongolian.lengths.tips.vest).toBe("Зөвлөгөө: танд таардаг хантаазыг хэмжиж болно.");
    for (const text of [english, mongolian]) for (const kind of KINDS) {
      expect(text.garmentLength[kind].label).toBeTruthy();
      expect(text.lengths.tips[kind]).toBeTruthy();
    }
  });
});

describe("no sleeve where there is none", () => {
  const vest = applyGarmentKind(DEFAULT_SPEC, "vest");

  it("drafts a хантааз without a sleeve piece", () => {
    expect(draftPattern(vest).pieces.filter(({ id }) => /sleeve/i.test(id))).toEqual([]);
  });

  it("leaves the sleeve out of a хантааз's link, even when the photo showed one, and keeps it for a tee", () => {
    const vestLink = new URL(studioSpecHref(vest, undefined, false, [], { hem: null, sleeveAt: 0.8, top: null }), "http://x").searchParams;
    expect(vestLink.has("sleeve")).toBe(false);
    expect(vestLink.has("sleeveAt")).toBe(false);
    const teeLink = new URL(studioSpecHref(DEFAULT_SPEC, undefined, false, [], { hem: null, sleeveAt: 0.8, top: null }), "http://x").searchParams;
    expect(teeLink.has("sleeve") && teeLink.has("sleeveAt")).toBe(true);
  });

  it("opens a хантааз link with no sleeve, and ignores one given", () => {
    const opened = readSpecParams({ garment: "vest", fit: "regular", neckline: "crew", length: "58" });
    expect(opened?.kind).toBe("vest");
    expect(readSpecParams({ garment: "vest", fit: "regular", neckline: "crew", length: "58", sleeve: "70" })?.measurements.sleeve).toBe(DEFAULT_SPEC.measurements.sleeve);
  });

  it("never gives a хантааз a sleeve length from a photo", () => {
    expect(measuredSpec(vest, null, 1.6).measurements.sleeve).toBe(vest.measurements.sleeve);
  });
});
