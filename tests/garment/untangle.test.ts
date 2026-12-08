import { describe, expect, it } from "vitest";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import { garmentCrossings } from "./garmentCrossings";

const SIDE = 12, SPACING = 0.015;

describe("tangle recovery", () => {
  it("frees a sheet that has been pushed through another, whichever side was right", () => {
    const positions: number[] = [], triangles: number[] = [], corners: number[] = [];
    const sheet = (heightAt: (u: number, v: number) => number) => {
      const first = positions.length / 3;
      for (let j = 0; j <= SIDE; j++) for (let i = 0; i <= SIDE; i++) positions.push(i * SPACING, heightAt(i * SPACING, j * SPACING), j * SPACING);
      const add = (i: number, j: number) => { triangles.push(first + i + j * (SIDE + 1)); corners.push(i * SPACING, j * SPACING); };
      for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) { add(i, j); add(i + 1, j); add(i, j + 1); add(i + 1, j); add(i + 1, j + 1); add(i, j + 1); }
    };
    sheet(() => 0.5);
    // Above the first sheet, but for a 1 cm deep dent through its middle.
    sheet((u, v) => 0.51 - 0.02 * Math.exp(-((u - 0.092) ** 2 + (v - 0.088) ** 2) / 0.0012));
    const count = positions.length / 3, none = () => new Uint8Array(count);
    const state = createDrapeState({ positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles), corners: Float64Array.from(corners), layers: new Float64Array(count).fill(1), isBodice: none(), isRib: none(), isSeam: none() }, FABRIC_PRESETS.jersey);
    state.weight = 0;
    state.tethers.anchor.forEach((_, v) => { state.tethers.anchor[v] = v; });
    expect(garmentCrossings(state.positions, state.grain.triangles)).toBeGreaterThan(20);
    for (let step = 0; step < 360; step++) stepDrape(state, { field: null, limbs: [], holdsSleeves: false }, 1 / 720);
    expect(garmentCrossings(state.positions, state.grain.triangles)).toBe(0);
  });
});
