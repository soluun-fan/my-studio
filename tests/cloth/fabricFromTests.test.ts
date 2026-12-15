import { describe, expect, it } from "vitest";
import { customFabricSchema } from "@/lib/cloth/customFabricSchema";
import { fabricFromTests } from "@/lib/cloth/fabricFromTests";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { FABRIC_TUNING_RANGES } from "@/lib/cloth/fabricTuningRanges";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import type { FabricId, FabricPhysics } from "@/types/fabric";
import { cusickDrape } from "../drape/cusickDrape";

describe("a fabric from test results", () => {
  it("turns each test into the solver's units", () => {
    const { tuning, clamped } = fabricFromTests({ gsm: 180, bendingWarpCm: 2, bendingWeftCm: 1.28, extensionWarpPct: 1, extensionWeftPct: 4, biasExtensionPct: 2 });
    expect(tuning.gsm).toBe(180);
    expect(tuning.bendingLengthCm).toBeCloseTo(1.6, 9); // √(2 × 1.28)
    expect(tuning.warpStiffness).toBeCloseTo(9806.65, 6); // 98.07 N/m at 1 %
    expect(tuning.weftStiffness).toBeCloseTo(2451.66, 2);
    expect(tuning.shearStiffness).toBeCloseTo(61.5, 9); // 123 / 2
    expect(clamped).toEqual([]);
  });

  it("leaves out what was not measured, and one bending direction stands for both", () => {
    expect(fabricFromTests({})).toEqual({ tuning: {}, clamped: [] });
    expect(fabricFromTests({ bendingWeftCm: 1.4 }).tuning).toEqual({ bendingLengthCm: 1.4 });
  });

  it("brings values the solver cannot take within its range, and says which", () => {
    const { tuning, clamped } = fabricFromTests({ gsm: 900, extensionWeftPct: 2000 });
    expect(tuning.gsm).toBe(FABRIC_TUNING_RANGES.gsm.max);
    expect(tuning.weftStiffness).toBe(FABRIC_TUNING_RANGES.weftStiffness.min);
    expect(clamped).toEqual(["gsm", "weftStiffness"]);
  });

  it("gives back every library fabric from the tests its own numbers predict", () => {
    for (const [id, preset] of Object.entries(FABRIC_PRESETS) as [FabricId, (typeof FABRIC_PRESETS)[FabricId]][]) {
      const { tuning, clamped } = fabricFromTests({
        gsm: preset.gsm, bendingWarpCm: preset.bendingLengthCm, bendingWeftCm: preset.bendingLengthCm,
        extensionWarpPct: 9806.65 / preset.warpStiffness, extensionWeftPct: 9806.65 / preset.weftStiffness, biasExtensionPct: 123 / preset.shearStiffness,
      });
      for (const key of ["gsm", "bendingLengthCm", "warpStiffness", "weftStiffness", "shearStiffness"] as (keyof FabricPhysics)[]) {
        const { min, max } = FABRIC_TUNING_RANGES[key];
        const expected = Math.min(max, Math.max(min, preset[key]));
        expect(tuning[key], `${id} ${key}`).toBeCloseTo(expected, 6);
        expect(clamped.includes(key), `${id} ${key}`).toBe(expected !== preset[key]);
      }
    }
  });

  it("a soft knit measured as a stiff woven drapes like one", () => {
    const jersey = cusickDrape(FABRIC_PRESETS.jersey);
    const { tuning } = fabricFromTests({ gsm: 220, bendingWarpCm: 2.2, bendingWeftCm: 1.8, extensionWarpPct: 1, extensionWeftPct: 1.6, biasExtensionPct: 2 });
    const measured = cusickDrape(tunedFabric("jersey", tuning));
    expect(measured).toBeGreaterThan(jersey + 0.15);
  }, 120000);
});

describe("a custom fabric as saved", () => {
  const custom = { id: "custom-1", name: "Mill sample 14", base: "linen", tests: { gsm: 210, bendingWarpCm: 2.1, extensionWeftPct: 3 } };

  it("is accepted with any subset of tests", () => {
    expect(customFabricSchema.safeParse(custom).success).toBe(true);
    expect(customFabricSchema.safeParse({ ...custom, tests: {} }).success).toBe(true);
  });

  it("refuses a bad id, an unknown base, an empty name, zero, a typo-sized value or an unknown test", () => {
    for (const bad of [
      { ...custom, id: "linen" }, { ...custom, base: "kevlar" }, { ...custom, name: "  " },
      { ...custom, tests: { gsm: 0 } }, { ...custom, tests: { gsm: 21000 } }, { ...custom, tests: { stretch: 5 } },
    ]) expect(customFabricSchema.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
  });
});
