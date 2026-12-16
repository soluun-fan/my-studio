import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

/** More than the cloth ever needs to settle (substeps). */
const PLENTY = 360 * 8;
const rest = (cloth: LiveCloth) => { let taken = 0; for (; taken < PLENTY && cloth.phase !== "still"; taken++) cloth.step(); return taken; };
const lowest = (positions: Float32Array, { first, count }: { first: number; count: number }) => {
  let low = Infinity;
  for (let v = first; v < first + count; v++) low = Math.min(low, positions[v * 3 + 1]);
  return low;
};
const crossingsOf = (cloth: LiveCloth, positions: Float32Array) => {
  const spots = new Map<string, number>();
  const sewn = Array.from({ length: positions.length / 3 }, (_, v) => { const spot = positions.subarray(v * 3, v * 3 + 3).join(); if (!spots.has(spot)) spots.set(spot, v); return spots.get(spot)!; });
  return garmentCrossings(Float64Array.from(positions), cloth.parts.flatMap(({ first, index }) => index.map((v) => sewn[first + v])));
};
const longer = (spec: GarmentSpec, cm: number): GarmentSpec => ({ ...spec, measurements: { ...spec.measurements, length: spec.measurements.length + cm } });

// Video first, engine (1): an edit in 2D is cut into the live cloth while it keeps simulating, never sewn again from the start.
describe("live cloth re-cut in place", () => {
  const wearer = wearerOf(DEFAULT_SPEC, { kind: "body", gender: "male", display: "full", pose: "relaxed" });
  const body = meshOfMannequin(buildMannequin(wearer));
  const cloth = new LiveCloth({ spec: DEFAULT_SPEC, fabric: "jersey", wearer, body, relaxed: body });

  it("a longer body, cut in at rest, falls from where the cloth hung and rests longer, without crossings", () => {
    const sewnFor = rest(cloth);
    const front = () => cloth.parts.find((part) => part.key === "front")!;
    const before = lowest(cloth.frame().positions, front());
    cloth.recut(longer(DEFAULT_SPEC, 8));
    expect(cloth.phase).toBe("falling");
    const settledIn = rest(cloth);
    expect(cloth.phase).toBe("still");
    expect(settledIn).toBeLessThan(sewnFor);
    const { positions } = cloth.frame();
    const drop = before - lowest(positions, front());
    expect(drop).toBeGreaterThan(0.05);
    expect(drop).toBeLessThan(0.11);
    expect(crossingsOf(cloth, positions)).toBe(0);
  }, 120000);

  it("cut in again while still falling, it keeps going and stays finite", () => {
    cloth.recut(longer(DEFAULT_SPEC, 4));
    for (let step = 0; step < 60; step++) cloth.step();
    cloth.recut(longer(DEFAULT_SPEC, 2));
    expect(cloth.phase).toBe("falling");
    rest(cloth);
    const { positions } = cloth.frame();
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(crossingsOf(cloth, positions)).toBe(0);
  }, 120000);

  it("while still being sewn, an edit starts the sewing again in the new pattern", () => {
    const fresh = new LiveCloth({ spec: DEFAULT_SPEC, fabric: "jersey", wearer, body, relaxed: body });
    for (let step = 0; step < 10; step++) fresh.step();
    fresh.recut(longer(DEFAULT_SPEC, 4));
    expect(fresh.phase).toBe("sewing");
    expect(fresh.frame().positions.every(Number.isFinite)).toBe(true);
  }, 60000);
});
