import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { clothStrainStress } from "@/lib/drape/clothStrainStress";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { GarmentSpec } from "@/types/pattern";

type Sheet = Parameters<typeof clothStrainStress>[0];

/**
 * A grid sheet: rest shape `columns` × `rows` cells of `cell` m in pattern x (weft) and y (warp); `place` puts each rest point
 * in 3D; `gsm` its weight; every triangle with the same stiffness (N/m) on weft, warp and shear.
 */
function sheet(columns: number, rows: number, cell: number, place: (x: number, y: number) => number[], gsm: number, stiffness: number, wrap = false): Sheet {
  const across = wrap ? columns : columns + 1;
  const id = (i: number, j: number) => j * across + (wrap ? i % columns : i);
  const positions: number[] = [], mass = new Float64Array(across * (rows + 1));
  for (let j = 0; j <= rows; j++) for (let i = 0; i < across; i++) positions.push(...place(i * cell, j * cell));
  const triangles: number[] = [], restInverse: number[] = [], compliance: number[] = [], limit: number[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    for (const corner of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) {
      triangles.push(...corner.map(([x, y]) => id(x, y)));
      const [a, b, c] = corner.map(([x, y]) => [x * cell, y * cell]);
      const [ax, ay, bx, by] = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]], determinant = ax * by - bx * ay;
      restInverse.push(by / determinant, -bx / determinant, -ay / determinant, ax / determinant);
      const area = Math.abs(determinant) / 2;
      compliance.push(...[0, 1, 2].map(() => 1 / (stiffness * area)));
      limit.push(1.5, 1.5);
      for (const [x, y] of corner) mass[id(x, y)] += (area * gsm) / 1000 / 3;
    }
  }
  return {
    positions: Float64Array.from(positions),
    inverseMass: mass.map((m) => (m > 0 ? 1 / m : 0)),
    isBodice: new Uint8Array(mass.length).fill(1),
    grain: { triangles: Uint32Array.from(triangles), restInverse: Float64Array.from(restInverse), compliance: Float64Array.from(compliance), limit: Float64Array.from(limit) },
  } as unknown as Sheet;
}

describe("strain and stress maps (plan H1)", () => {
  it("a tube stretched round a body reads its hoop strain, and stiffness × strain as stress", () => {
    const [around, width, radius, stiffness] = [48, 0.6, 0.1, 400];
    const cell = width / around;
    const tube = sheet(around, 6, cell, (x, y) => [radius * Math.cos((2 * Math.PI * x) / width), 0.2 - y, radius * Math.sin((2 * Math.PI * x) / width)], 1e-6, stiffness, true);
    const { strain, stress } = clothStrainStress(tube);
    const hoop = (2 * radius * Math.sin(Math.PI / around)) / cell - 1;
    for (const value of strain) expect(value).toBeCloseTo(hoop, 4);
    for (const value of stress) expect(Math.abs(value - stiffness * hoop) / (stiffness * hoop)).toBeLessThan(0.01);
  });

  it("cloth hanging unstretched is pulled at the top by the weight below over its width, and not stretched", () => {
    const [height, gsm] = [1, 200];
    // 10 × 50 cells of 2 cm: a strip 0.2 m wide and 1 m long, hanging as cut.
    const strip = sheet(10, 50, 0.02, (x, y) => [x, -y, 0], gsm, 1e6);
    const { strain, stress } = clothStrainStress(strip);
    const weightPerWidth = ((gsm / 1000) * height * 9.81);
    const topRow = Array.from(stress.slice(0, 11)), bottomRow = Array.from(stress.slice(-11));
    for (const value of topRow) expect(Math.abs(value - weightPerWidth) / weightPerWidth).toBeLessThan(0.08);
    for (const value of bottomRow) expect(value).toBeLessThan(weightPerWidth * 0.1);
    for (const value of strain) expect(value).toBeLessThan(1e-5);
  });

  it("sheared cloth (a rhombus, edges unstretched) reads the stretch along its long diagonal", () => {
    const tilt = 0.25;
    const patch = sheet(4, 4, 0.05, (x, y) => [x + y * Math.sin(tilt), -y * Math.cos(tilt), 0], 1e-6, 1e6);
    const { strain } = clothStrainStress(patch);
    // Edges u = (1, 0) and v = (sin θ, −cos θ): FᵀF = [[1, sin θ], [sin θ, 1]], larger eigenvalue 1 + sin θ.
    for (const value of strain) expect(value).toBeCloseTo(Math.sqrt(1 + Math.sin(tilt)) - 1, 6);
  });

  it("a slim tee is strained and stressed more than a regular one", () => {
    const BODY = { kind: "body", gender: "male", display: "full", pose: "relaxed" } as const;
    const [loose, slim] = ([["regular", 0], ["slim", -8]] as const).map(([fit, change]) => {
      const spec: GarmentSpec = { measurements: { ...DEFAULT_SPEC.measurements, chest: DEFAULT_SPEC.measurements.chest + change }, style: { ...DEFAULT_SPEC.style, fit } };
      const { strain, stress } = clothStrainStress(settleGarment({ spec, fabric: "jersey", mannequin: BODY }).state);
      const mean = (values: Float32Array) => values.reduce((sum, value) => sum + value, 0) / values.length;
      return { strain: mean(strain), stress: mean(stress) };
    });
    expect(slim.strain).toBeGreaterThan(loose.strain);
    expect(slim.stress).toBeGreaterThan(loose.stress);
  }, 240000);
});

describe("fit map scales", () => {
  it("band each map in five steps from 0 to its full value, in the unit shown", async () => {
    const { FIT_MAP_SCALES } = await import("@/lib/drape/fitMapScales");
    for (const { full, bands, toShown } of Object.values(FIT_MAP_SCALES)) {
      expect(bands).toHaveLength(6);
      expect(bands[0]).toBe(0);
      expect(bands.at(-1)).toBeCloseTo(full * toShown, 9);
    }
  });
});

describe("the finished drape carries the new maps", () => {
  it("every piece has a strain and a stress per point, finite and not negative", async () => {
    const { drapeGarment } = await import("@/lib/garment/drapeGarment");
    const BODY = { kind: "body", gender: "male", display: "full", pose: "relaxed" } as const;
    const { parts } = drapeGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY });
    for (const part of parts) {
      const points = part.position.length / 3;
      for (const values of [part.fit!.strain, part.fit!.stress]) {
        expect(values).toHaveLength(points);
        expect(values.every((value) => Number.isFinite(value) && value >= 0)).toBe(true);
      }
    }
  }, 300000);
});
