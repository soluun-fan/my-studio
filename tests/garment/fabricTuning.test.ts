import { describe, expect, it } from "vitest";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { tuningScale } from "@/app/(main)/studio/_features/tuningScale";

describe("fabric tuning (Property Editor)", () => {
  it("puts the edited properties over the preset and keeps the rest", () => {
    const tuned = tunedFabric("jersey", { bendingLengthCm: 3 });
    expect(tuned.bendingLengthCm).toBe(3);
    expect(tuned.gsm).toBe(FABRIC_PRESETS.jersey.gsm);
    expect(tunedFabric("jersey")).toBe(FABRIC_PRESETS.jersey);
  });

  it("is refused by the drape service outside its range", () => {
    const base = { spec: undefined, fabric: "jersey", mannequin: undefined };
    const tuningOf = (tuning: unknown) => drapeRequestSchema.safeParse({ ...base, tuning }).error?.issues.some((issue) => issue.path[0] === "tuning") ?? false;
    expect(tuningOf({ gsm: 200 })).toBe(false);
    expect(tuningOf({ gsm: 5000 })).toBe(true);
    expect(tuningOf({ thickness: 1 })).toBe(true);
  });

  it("slides back to the value it shows", () => {
    for (const key of ["gsm", "damping", "weftStiffness"] as const) {
      const scale = tuningScale(key), value = FABRIC_PRESETS.poplin[key];
      expect(Math.abs(scale.toValue(scale.toPosition(value)) - value) / value).toBeLessThan(0.01);
    }
  });
});
