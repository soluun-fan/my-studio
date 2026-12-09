import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { contactPressure } from "@/lib/drape/contactPressure";
import { grainStretch } from "@/lib/drape/grainStretch";
import { clothPressure } from "@/lib/drape/clothPressure";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { GarmentSpec } from "@/types/pattern";

const BODY = { kind: "body", gender: "male", display: "full", pose: "relaxed" } as const;
const settled = (spec: GarmentSpec, fabric: "jersey" | "satin" = "jersey") => settleGarment({ spec, fabric, mannequin: BODY });

// The CLO plan, item 5: fit maps beyond tightness. A pressure map is only worth reading if its forces add up.
describe("fit maps", () => {
  it("pressure follows the membrane law on a stretched tube: tension over radius", () => {
    const [around, up, width, height, radius, stiffness] = [48, 6, 0.6, 0.2, 0.1, 400];
    const positions = new Float64Array(around * up * 3), push = new Float64Array(around * up * 3);
    for (let j = 0; j < up; j++) for (let i = 0; i < around; i++) {
      const angle = (i / around) * 2 * Math.PI, v = (j * around + i) * 3;
      positions.set([radius * Math.cos(angle), (j / (up - 1)) * height, radius * Math.sin(angle)], v);
      push.set([Math.cos(angle), 0, Math.sin(angle)], v);
    }
    const triangles: number[] = [], restInverse: number[] = [], compliance: number[] = [], limit: number[] = [];
    const flat = (i: number, j: number) => [(i / around) * width, (j / (up - 1)) * height];
    for (let j = 0; j < up - 1; j++) for (let i = 0; i < around; i++) {
      const next = (i + 1) % around;
      for (const corner of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) {
        triangles.push(...corner.map(([x, y]) => y * around + (x === around ? 0 : x === i + 1 ? next : x)));
        const [a, b, c] = corner.map(([x, y]) => flat(x, y));
        const [ax, ay, bx, by] = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]], determinant = ax * by - bx * ay;
        restInverse.push(by / determinant, -bx / determinant, -ay / determinant, ax / determinant);
        compliance.push(...[stiffness, stiffness, stiffness].map((k) => 1 / (k * Math.abs(determinant) / 2)));
        limit.push(1.5, 1.5);
      }
    }
    const grain = { triangles: Uint32Array.from(triangles), restInverse: Float64Array.from(restInverse), compliance: Float64Array.from(compliance), limit: Float64Array.from(limit) };
    const pressure = clothPressure({ positions, grain } as unknown as Parameters<typeof clothPressure>[0], push);
    const strain = (2 * Math.PI * radius) / width - 1, expected = (stiffness * strain) / radius;
    const middle = Array.from(pressure.slice(around * 2, around * 4));
    for (const value of middle) expect(Math.abs(value - expected) / expected).toBeLessThan(0.05);
  });

  it("a slim tee presses harder and stretches further round the chest than a loose one", () => {
    const readings = ([["regular", 0], ["slim", -8]] as const).map(([fit, change]) => {
      const spec: GarmentSpec = { measurements: { ...DEFAULT_SPEC.measurements, chest: DEFAULT_SPEC.measurements.chest + change }, style: { ...DEFAULT_SPEC.style, fit } };
      const { state, form } = settled(spec);
      const pressure = contactPressure(state, form), { across, limit } = grainStretch(state);
      const mean = (values: Float32Array) => values.reduce((sum, value) => sum + value, 0) / values.length;
      return { pressure: mean(pressure), stretch: mean(across), limit: mean(limit) };
    });
    const [loose, slim] = readings;
    expect(slim.pressure).toBeGreaterThan(loose.pressure * 1.2);
    expect(slim.stretch).toBeGreaterThan(loose.stretch);
    // Nearer the fabric's lock-up stretch. (At the shoulders the coarse cloth goes past it: up to 2.7 times on the slim tee.)
    expect(slim.limit).toBeGreaterThan(loose.limit);
  }, 240000);

  // Reading pressure steps the cloth on: it had moved satin's last folds in every finished drape (up to 2.4% of a screenshot).
  it("reading the pressure leaves the drape as it was", () => {
    const { state, form } = settled(DEFAULT_SPEC, "satin");
    const before = Array.from(state.positions);
    contactPressure(state, form);
    expect(Array.from(state.positions)).toEqual(before);
  }, 240000);
});
