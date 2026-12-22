import { describe, expect, it } from "vitest";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { clothTuning } from "@/lib/cloth/clothTuning";
import { CLOTH_PROFILES } from "@/lib/cloth/clothProfiles";
import { CLOTH_VALUES } from "@/lib/cloth/clothValues";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_IDS } from "@/lib/cloth/fabricIds";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import { fabricFromCloth } from "@/lib/cloth/fabricFromCloth";
import type { TeePhotoReading } from "@/types/ai";
import type { ClothField, FabricId } from "@/types/fabric";

type Sure = "high" | "medium" | "low";
const read = <Value>(value: Value, confidence: Sure = "high") => ({ value, confidence, source: "detected" as const });
const FIELDS = Object.keys(CLOTH_VALUES) as ClothField[];
/**
 * Fabrics no photo tells apart from an everyday one (a double knit from a single, same weight, stretch and face): the everyday one is
 * picked. The хантааз brocade is satin's lookalike on purpose (D-76): only a vest wears it, never a photo's cloth reading.
 */
const LOOKALIKES: Partial<Record<FabricId, FabricId>> = { interlock: "jersey", brocade: "satin" };

/** A reading of the cloth as each field's first value in a fabric's profile, all seen clearly, and the AI naming `named`. */
function readingOf(fabric: FabricId, named: TeePhotoReading["fabric"]["value"] = "jersey", confidence: Sure = "high") {
  const cloth = Object.fromEntries(FIELDS.map((field) => [field, read(CLOTH_PROFILES[fabric][field][0], confidence)]));
  return { ...cloth, fabric: read(named, "low") } as Pick<TeePhotoReading, ClothField | "fabric">;
}

describe("fabric from the cloth's properties (plan E4)", () => {
  it("every profile uses only values the reader may answer", () => {
    for (const fabric of FABRIC_IDS) for (const field of FIELDS) {
      for (const value of CLOTH_PROFILES[fabric][field]) expect(CLOTH_VALUES[field] as readonly string[], `${fabric} ${field}`).toContain(value);
    }
  });

  it("each of the fabrics is the one picked for its own look, but interlock, which looks just like jersey", () => {
    for (const fabric of FABRIC_IDS) expect(fabricFromCloth(readingOf(fabric)), fabric).toBe(LOOKALIKES[fabric] ?? fabric);
  });

  it("knit or woven outweighs a wrong name: a ribbed, stretchy knit is rib knit even when named poplin", () => {
    expect(fabricFromCloth({ ...readingOf("ribKnit"), fabric: read("poplin") })).toBe("ribKnit");
  });

  it("the name breaks a tie: a crisp, matt woven of unclear surface is poplin, or linen when the reader names linen", () => {
    const crisp = { ...readingOf("poplin"), clothSurface: read("fuzzy" as const) };
    expect(fabricFromCloth(crisp)).toBe("poplin");
    expect(fabricFromCloth({ ...crisp, fabric: read("linen", "medium") })).toBe("linen");
  });

  it("typical photos: indigo twill jeans, a shiny slip dress, a sheer blouse, a sweatshirt, corduroy, a velvet dress", () => {
    const photo = (kind: string, weight: string, drape: string, sheen: string, stretch: string, surface: string) =>
      ({ clothKind: read(kind), clothWeight: read(weight), clothDrape: read(drape), clothSheen: read(sheen), clothStretch: read(stretch), clothSurface: read(surface), fabric: read("jersey", "low") }) as Pick<TeePhotoReading, ClothField | "fabric">;
    expect(fabricFromCloth(photo("woven", "heavy", "stiff", "matt", "none", "twill"))).toBe("denimHeavy");
    expect(fabricFromCloth(photo("woven", "medium", "stiff", "matt", "some", "twill"))).toBe("denim");
    expect(fabricFromCloth(photo("woven", "light", "fluid", "glossy", "none", "smooth"))).toBe("charmeuse");
    expect(fabricFromCloth(photo("woven", "sheer", "fluid", "soft", "none", "smooth"))).toBe("chiffon");
    expect(fabricFromCloth(photo("knit", "heavy", "soft", "matt", "some", "fuzzy"))).toBe("fleece");
    expect(fabricFromCloth(photo("woven", "heavy", "stiff", "soft", "none", "corded"))).toBe("corduroy");
    expect(fabricFromCloth(photo("woven", "heavy", "fluid", "soft", "none", "pile"))).toBe("velvet");
  });

  it("the reading schema carries the six cloth fields, with only these values", () => {
    const reading = { ...readingOf("linen"), garment: "tee" };
    const shape = teePhotoReadingSchema.pick({ clothKind: true, clothWeight: true, clothDrape: true, clothSheen: true, clothStretch: true, clothSurface: true });
    expect(shape.safeParse(reading).success).toBe(true);
    expect(shape.safeParse({ ...reading, clothSurface: read("lace") }).success).toBe(false);
  });
});

describe("tuning from the cloth's weight and hang (plan E4)", () => {
  it("nothing when the fabric already looks as read", () => {
    for (const fabric of FABRIC_IDS) expect(clothTuning(fabric, readingOf(fabric)), fabric).toBeUndefined();
  });

  it("a heavier or stiffer look than the fabric's own moves weight and bending length, within limits and the sliders' range", () => {
    const heavy = { clothWeight: read("heavy" as const), clothDrape: read("stiff" as const) };
    const tuning = clothTuning("silk", heavy);
    expect(tuning?.gsm).toBeCloseTo(FABRIC_PRESETS.silk.gsm * 1.4, 0);
    expect(tuning?.bendingLengthCm).toBeCloseTo(FABRIC_PRESETS.silk.bendingLengthCm * 1.15 ** 2, 1);
    for (const fabric of FABRIC_IDS) for (const weight of CLOTH_VALUES.clothWeight) for (const drape of CLOTH_VALUES.clothDrape) {
      const { gsm, bendingLengthCm } = clothTuning(fabric, { clothWeight: read(weight), clothDrape: read(drape) }) ?? {};
      if (gsm) expect(gsm).toBeGreaterThanOrEqual(FABRIC_TUNING_RANGES.gsm.min);
      if (gsm) expect(gsm).toBeLessThanOrEqual(Math.min(FABRIC_TUNING_RANGES.gsm.max, FABRIC_PRESETS[fabric].gsm * 1.4 + 1));
      if (bendingLengthCm) expect(bendingLengthCm).toBeLessThanOrEqual(FABRIC_TUNING_RANGES.bendingLengthCm.max);
    }
  });

  it("an unsure answer, or a fabric measured past the sliders' range, is left alone", () => {
    expect(clothTuning("silk", { clothWeight: read("heavy", "low"), clothDrape: read("stiff", "low") })).toBeUndefined();
    expect(clothTuning("tulle", { clothWeight: read("heavy"), clothDrape: read("fluid") })?.gsm).toBeUndefined();
  });
});
