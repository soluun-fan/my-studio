import { describe, expect, it } from "vitest";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { drapeOn } from "@/lib/garment/drapeOn";
import { fineSpacing } from "@/lib/garment/fineSpacing";
import { liveSpacing } from "@/lib/garment/liveSpacing";
import { qualitySpacing } from "@/lib/garment/qualitySpacing";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { DrapeRequest } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const WOMAN = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;

describe("simulation quality (plan D1)", () => {
  it("normal cuts as always; fast coarser, fitting finer, for a tee and for a long dress", () => {
    for (const [spec, mannequin] of [[DEFAULT_SPEC, FORM], [applyGarmentKind(DEFAULT_SPEC, "dress"), WOMAN]] as const) {
      const { design, cut } = sewnGarmentOf(spec, wearerOf(spec, mannequin));
      const at = (quality?: DrapeRequest["quality"]) => qualitySpacing(quality, cut.looseCount, DRAPE_PARTICLE_DISTANCE);
      expect(at()).toBe(fineSpacing(cut.looseCount, DRAPE_PARTICLE_DISTANCE));
      expect(at("normal")).toBe(at());
      expect(at("fast")).toBeGreaterThan(at());
      expect(at("fitting")).toBeLessThan(at());
      const points = (quality?: DrapeRequest["quality"]) => cutGarment(design, at(quality)).looseCount;
      expect(points("fitting")).toBeGreaterThan(1.5 * points());
      expect(points("fast")).toBeLessThan(0.8 * points());
    }
    expect(qualitySpacing("fitting", 1000, DRAPE_PARTICLE_DISTANCE)).toBe(0.005);
  }, 120_000);

  it("the live cloth: normal as it was (2 cm), fast coarser, fitting finer", () => {
    expect(liveSpacing()).toBe(0.02);
    expect(liveSpacing("normal")).toBe(0.02);
    expect(liveSpacing("fast")).toBeGreaterThan(0.02);
    expect(liveSpacing("fitting")).toBeLessThan(0.02);
  });

  it("is checked in the drape request", () => {
    const request = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };
    expect(drapeRequestSchema.safeParse({ ...request, quality: "fitting" }).success).toBe(true);
    expect(drapeRequestSchema.safeParse({ ...request, quality: "ultra" }).success).toBe(false);
  });

  it("drapes a tee at fast quality with fewer points than normal, finite", () => {
    const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };
    const wearer = wearerOf(DEFAULT_SPEC, FORM);
    const count = (quality?: DrapeRequest["quality"]) => drapeOn({ ...request, quality }, wearer).parts.reduce((sum, part) => sum + part.position.length / 3, 0);
    const fast = drapeOn({ ...request, quality: "fast" }, wearer);
    expect(fast.parts.every((part) => part.position.every(Number.isFinite))).toBe(true);
    expect(count("fast")).toBeLessThan(0.8 * count());
  }, 600_000);
});
