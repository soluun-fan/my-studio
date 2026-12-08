import { describe, expect, it } from "vitest";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { hashTriangles } from "@/lib/drape/hashTriangles";
import { meshRings } from "@/lib/drape/meshRings";
import { selfCollide } from "@/lib/drape/selfCollide";
import type { DrapeMesh } from "@/types/drape";

/** A 4 cm square of cloth and a 2 cm one lying `gap` above its middle: a sleeve on a body panel. */
function stackedSquares(gap: number): DrapeMesh {
  const square = (x: number, z: number, size: number, y: number) => [x, y, z, x + size, y, z, x + size, y, z + size, x, y, z + size];
  const flat = [0, 0, 0.04, 0, 0.04, 0.04, 0, 0, 0.04, 0.04, 0, 0.04];
  return {
    positions: new Float64Array([...square(0, 0, 0.04, 0), ...square(0.01, 0.005, 0.02, gap)]),
    triangles: new Uint32Array([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]),
    corners: new Float64Array([...flat, ...flat]),
    layers: new Float64Array(8).fill(1),
    isBodice: new Uint8Array(8),
    isSeam: new Uint8Array(8),
    isRib: new Uint8Array(8),
  };
}

describe("cloth-on-cloth contact", () => {
  it("never tests a point against its own neighbourhood", () => {
    const { start, list } = meshRings(new Uint32Array([0, 1, 2, 1, 3, 2, 3, 4, 2]), 5, 1);
    expect([...list.slice(start[0], start[1])].sort()).toEqual([1, 2]);
    expect([...list.slice(start[2], start[3])].sort()).toEqual([0, 1, 3, 4]);
  });

  it("holds cloth that comes too close off the other cloth, on the side it came from", () => {
    const state = createDrapeState(stackedSquares(0.003), FABRIC_PRESETS.jersey);
    hashTriangles(state.positions, state.grain.triangles, state.contact);
    selfCollide(state);
    const height = (offset: number) => [1, 4, 7, 10].map((k) => state.positions[offset + k]);
    // Corrections are shared with the lower cloth, which tilts a little as each point is handled in turn.
    expect(Math.min(...height(12)) - Math.max(...height(0))).toBeGreaterThan(0.9 * state.contact.distance);
  });

  it("pushes a point that passed through this substep back to its own side", () => {
    const state = createDrapeState(stackedSquares(0.003), FABRIC_PRESETS.jersey);
    state.positions[13] = -0.002;
    hashTriangles(state.positions, state.grain.triangles, state.contact);
    selfCollide(state);
    const below = Math.max(...[1, 4, 7, 10].map((k) => state.positions[k]));
    expect(state.positions[13] - below).toBeGreaterThan(0.001);
  });
});
