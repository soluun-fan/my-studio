import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { drapeFriction } from "@/lib/drape/drapeFriction";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { DrapeMesh, DrapeRequest } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "silk", mannequin: FORM };
const meanHeight = (positions: Float64Array, count: number) => {
  let sum = 0;
  for (let v = 0; v < count; v++) sum += positions[v * 3 + 1];
  return sum / count;
};

describe("Friction (plan J4): static and kinetic, per fabric and for the avatar", () => {
  const mesh = { positions: new Float64Array(9) } as unknown as DrapeMesh;

  it("leaves the solver's one value alone when no fabric sets its own", () => {
    expect(drapeFriction(mesh, FABRIC_PRESETS.silk, 3)).toBeUndefined();
  });

  it("gives each particle its fabric's static and kinetic friction; kinetic never above static", () => {
    const friction = drapeFriction(mesh, { ...FABRIC_PRESETS.silk, friction: 0.5, kineticFriction: 0.9 }, 4)!;
    expect(Array.from(friction.static)).toEqual([0.5, 0.5, 0.5, 0.35].map(Math.fround));
    expect(friction.kinetic[0]).toBeCloseTo(0.5, 6);
    const sliding = drapeFriction(mesh, { ...FABRIC_PRESETS.silk, kineticFriction: 0.2 }, 3)!;
    expect(sliding.static[0]).toBeCloseTo(0.35, 6);
    expect(sliding.kinetic[0]).toBeCloseTo(0.2, 6);
  });

  it("is checked in the drape request", () => {
    expect(fabricTuningSchema.safeParse({ friction: 0.6, kineticFriction: 0.5 }).success).toBe(true);
    expect(fabricTuningSchema.safeParse({ friction: 3 }).success).toBe(false);
  });

  it("grippy cloth or a grippy avatar holds the tee where it caught; slippery lets it ride back up (measured ±3 mm)", () => {
    const heightOf = (extra: Partial<DrapeRequest>) => {
      const { positions, mesh: { positions: laid } } = settleGarment({ ...request, ...extra });
      expect(positions.every(Number.isFinite)).toBe(true);
      return meanHeight(positions, laid.length / 3);
    };
    const slippery = heightOf({ tuning: { friction: 0.08, kineticFriction: 0.06 } });
    const grippy = heightOf({ tuning: { friction: 1.2, kineticFriction: 1 } });
    const grippyAvatar = heightOf({ mannequin: { ...FORM, friction: 3 } });
    expect(slippery - grippy).toBeGreaterThan(0.002);
    expect(slippery - grippyAvatar).toBeGreaterThan(0.002);
  }, 600_000);
});
