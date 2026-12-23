import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { GARMENT_TYPE_PHOTO_PART } from "@/lib/ai/garmentTypePhotoPart";
import { GARMENT_TYPES } from "@/lib/ai/garmentTypes";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { garmentTypeText as en } from "@/lib/i18n/en/garmentTypeText";
import { garmentTypeText as mn } from "@/lib/i18n/mn/garmentTypeText";
import { withReadParts } from "@/lib/parts/withReadParts";
import { draftKindPattern } from "@/lib/pattern/draftKindPattern";
import { GARMENT_TYPE_MAKES } from "@/lib/pattern/garmentTypeMakes";
import { readingOfType } from "@/lib/pattern/readingOfType";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import { lowerOfReading } from "@/lib/photo/lowerOfReading";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentType } from "@/types/garmentType";

// D-93: every garment type a photo can show opens as the nearest drafted garment.
const seen = <Value,>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READ: TeePhotoReading = {
  garment: "other", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("short"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("medium"),
  fabric: seen("jersey"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"),
  sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("knit"), clothWeight: seen("medium"),
  clothDrape: seen("soft"), clothSheen: seen("matt"), clothStretch: seen("some"), clothSurface: seen("smooth"), print: seen("plain"),
  garmentBox: { left: 200, top: 100, right: 800, bottom: 800 }, details: [],
};
const MADE = Object.keys(GARMENT_TYPE_MAKES) as (keyof typeof GARMENT_TYPE_MAKES)[];
const specOf = (type: GarmentType, read: Partial<TeePhotoReading> = {}) => {
  const reading = readingOfType({ ...READ, ...read, garmentType: type });
  return { reading, spec: withReadParts(readingToSpec(reading, DEFAULT_SPEC), reading) };
};

describe("garment types from a photo (D-93)", () => {
  it("names every type in the reader's catalogue and in both languages", () => {
    expect(GARMENT_TYPE_PHOTO_PART.choices.map(({ value }) => value)).toEqual([...GARMENT_TYPES]);
    expect(Object.keys(mn.names).sort()).toEqual(Object.keys(en.names).sort());
    expect(Object.keys(mn.madeAs).sort()).toEqual([...GARMENT_TYPES].sort());
    expect([...MADE, "other_clothing", "not_clothing"].sort()).toEqual([...GARMENT_TYPES].sort());
  });

  it("makes every type a valid spec of its kind that drafts and survives the studio link", () => {
    for (const type of MADE) {
      const { reading, spec } = specOf(type);
      expect(teePhotoReadingSchema.safeParse(reading).success, type).toBe(true);
      expect(spec.kind, type).toBe(GARMENT_TYPE_MAKES[type].kind);
      expect(specSchema.safeParse(spec).success, type).toBe(true);
      expect(draftKindPattern(spec).pieces.length, type).toBeGreaterThan(1);
      const params = Object.fromEntries(new URL(studioSpecHref(spec), "http://x").searchParams);
      expect(readSpecParams(params)?.kind, type).toBe(spec.kind);
    }
  });

  it("gives each type what its name says", () => {
    expect(specOf("hoodie").spec.style.collar).toBe("hood");
    expect(specOf("shirt").spec.kind).toBe("jacket");
    expect(specOf("shirt", { collar: seen("shirt"), details: ["collar"] }).spec.style.collar).toBeUndefined();
    expect(specOf("trench_coat", { details: ["lapels"] }).spec.style.collar).toBeUndefined();
    expect(specOf("shirt").spec.style.closure).toBeUndefined();
    expect(specOf("cardigan").spec.style.closure).toBeUndefined();
    expect(specOf("zip_hoodie").spec.style).toMatchObject({ collar: "hood", closure: "zip" });
    expect(specOf("polo").spec.style.collar).toBe("polo");
    expect(specOf("long_sleeve_tee").spec.measurements.sleeve).toBe(60);
    expect(specOf("shorts").spec.measurements.length).toBe(45);
    expect(specOf("leggings").spec.style).toMatchObject({ fit: "slim", legShape: "tapered" });
    expect(specOf("kimono").spec.kind).toBe("deel");
    const poncho = specOf("poncho").spec.addedParts ?? [];
    expect(poncho).toHaveLength(1);
    expect(poncho[0]).toMatchObject({ kind: "edge", on: "neckline" });
  });

  it("opens a blazer as the blazer, through its link too, and does not call its lapels left out", () => {
    const { reading, spec } = specOf("blazer", { details: ["lapels", "pockets"] });
    expect(spec.style.jacketCut).toBe("blazer");
    const params = Object.fromEntries(new URL(studioSpecHref(spec), "http://x").searchParams);
    expect(readSpecParams(params)?.style.jacketCut).toBe("blazer");
    expect(undraftedDetailsOf("jacket", reading.details)).not.toContain("lapels");
  });

  it("lists what the made garment leaves out", () => {
    expect(undraftedDetailsOf("tee", specOf("tank_top").reading.details)).toContain("sleeveless");
    expect(specOf("vest").reading.garment).toBe("vest");
    expect(undraftedDetailsOf("vest", specOf("vest").reading.details)).not.toContain("sleeveless");
    expect(undraftedDetailsOf("jacket", specOf("coat").reading.details)).toContain("coat_length");
  });

  it("puts trousers of the same cloth under a jumpsuit's top", () => {
    const { reading, spec } = specOf("jumpsuit");
    expect(spec.kind).toBe("tee");
    expect(lowerOfReading(reading, "tee", "#334455")).toEqual({ kind: "trousers", fit: "regular", length: "long", hex: "#334455" });
  });

  it("keeps the reading as it was for no type, another garment and no garment", () => {
    for (const garmentType of [undefined, "other_clothing", "not_clothing"] as const) expect(readingOfType({ ...READ, garment: "dress", garmentType })).toEqual({ ...READ, garment: "dress", garmentType });
  });
});
