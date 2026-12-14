import { describe, expect, it } from "vitest";
import { ClothPins } from "@/lib/garment/ClothPins";
import type { DrapeState } from "@/types/drape";

const stateOf = (masses: number[]) => ({ inverseMass: Float64Array.from(masses), positions: Float64Array.from(masses.flatMap((_, v) => [v, 0, 0])) }) as unknown as DrapeState;

describe("ClothPins", () => {
  it("holds pinned points still and gives back what they weighed", () => {
    const state = stateOf([1, 2, 3, 4]);
    const pins = new ClothPins(state);
    pins.add({ particles: [1, 2], inverseMass: [2, 3], centre: 2 });
    expect(Array.from(state.inverseMass)).toEqual([1, 0, 0, 4]);
    expect(Array.from(pins.positions())).toEqual([2, 0, 0]);
    pins.clear();
    expect(Array.from(state.inverseMass)).toEqual([1, 2, 3, 4]);
    expect(pins.positions().length).toBe(0);
  });

  it("restores a point under two pins to its weight before either", () => {
    const state = stateOf([1, 2, 3]);
    const pins = new ClothPins(state);
    pins.add({ particles: [0, 1], inverseMass: [1, 2], centre: 0 });
    pins.add({ particles: [1, 2], inverseMass: [0, 3], centre: 2 });
    pins.clear();
    expect(Array.from(state.inverseMass)).toEqual([1, 2, 3]);
  });

  it("pins again after the cloth is remade in another fabric", () => {
    const state = stateOf([1, 2, 3]);
    const pins = new ClothPins(state);
    pins.add({ particles: [0, 1], inverseMass: [1, 2], centre: 0 });
    pins.add({ particles: [1, 2], inverseMass: [0, 3], centre: 2 });
    state.inverseMass.set([5, 6, 7]);
    pins.reapply();
    expect(Array.from(state.inverseMass)).toEqual([0, 0, 0]);
    pins.clear();
    expect(Array.from(state.inverseMass)).toEqual([5, 6, 7]);
  });
});
