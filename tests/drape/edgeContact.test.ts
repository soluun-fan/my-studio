import { describe, expect, it } from "vitest";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { CellGrid } from "@/lib/drape/CellGrid";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { segmentGap } from "@/lib/drape/segmentGap";
import { selfCollide } from "@/lib/drape/selfCollide";
import { startFirmContact } from "@/lib/drape/startFirmContact";
import type { DrapeMesh } from "@/types/drape";

const meshOf = (positions: number[], triangles: number[]): DrapeMesh => {
  const count = positions.length / 3;
  return {
    positions: new Float64Array(positions), triangles: new Uint32Array(triangles),
    corners: new Float64Array(Array.from({ length: triangles.length / 3 }, () => [0, 0, 0.02, 0, 0.01, 0.02]).flat()),
    layers: new Float64Array(count).fill(1), isBodice: new Uint8Array(count), isSeam: new Uint8Array(count), isRib: new Uint8Array(count),
  };
};

/** Cloth that hangs free of crossings, as `stepDrape` finds it before edges are held apart. */
const hanging = (mesh: DrapeMesh) => {
  const state = createDrapeState(mesh, FABRIC_PRESETS.satin);
  startFirmContact(state.contact);
  return state;
};

/** Two triangles whose nearest edges cross like scissor blades, `gap` apart, with every corner far outside the other triangle. */
const blades = (gap: number) => meshOf([-0.01, 0, 0, 0.01, 0, 0, 0, -0.02, 0, 0, gap, -0.01, 0, gap, 0.01, 0, gap + 0.02, 0], [0, 1, 2, 3, 4, 5]);

/** Many small loose triangles in a box: a hard case for finding every near pair. */
function scatter(count: number) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const positions = Array.from({ length: count }, () => {
    const [x, y, z] = [random() * 0.1, random() * 0.1, random() * 0.1];
    return Array.from({ length: 3 }, () => [x + random() * 0.02, y + random() * 0.02, z + random() * 0.02]).flat();
  }).flat();
  return { mesh: meshOf(positions, Array.from({ length: count * 3 }, (_, k) => k)), random };
}

// 2026-12-09: the legs of satin trousers passed through each other at the fork, where only their edges met.
describe("edge against edge", () => {
  it("holds two edges apart that cross without any point touching a triangle", () => {
    const state = hanging(blades(0.001)), p = state.positions;
    selfCollide(state);
    expect(p[10] - p[1]).toBeCloseTo(state.contact.distance, 6);
  });

  it("brings back edges that passed through each other in this substep", () => {
    const state = hanging(blades(0.001)), p = state.positions;
    for (const v of [3, 4, 5]) p[v * 3 + 1] -= 0.003;
    selfCollide(state);
    expect(p[10] - p[1]).toBeCloseTo(state.contact.distance, 6);
  });

  it("never misses a pair that comes near while the cloth moves", () => {
    const { mesh, random } = scatter(60);
    const state = hanging(mesh), { positions: p, contact } = state, { edges, near } = contact;
    for (let step = 0; step < 40; step++) {
      for (let i = 0; i < p.length; i++) p[i] += (random() - 0.5) * 0.004;
      const placed = p.slice();
      selfCollide(state);
      const listed = new Set(Array.from({ length: near.edgeCount / 2 }, (_, k) => [near.edges[k * 2], near.edges[k * 2 + 1]].sort((x, y) => x - y).join()));
      for (let one = 0; one < edges.a.length; one++) for (let other = one + 1; other < edges.a.length; other++) {
        if (Math.floor(edges.a[one] / 3) === Math.floor(edges.a[other] / 3)) continue;
        if (Math.sqrt(segmentGap(placed, edges.a[one] * 3, edges.b[one] * 3, edges.a[other] * 3, edges.b[other] * 3)) < contact.distance) expect(listed.has(`${one},${other}`)).toBe(true);
      }
    }
  });

  it("reports cloth that has come apart instead of searching for ever", () => {
    const grid = new CellGrid(1, 0.04);
    expect(() => grid.place(0, Infinity, 0, 0, 0)).toThrow(/contact grid/);
    expect(() => grid.place(0, 0, 0, 0, 5)).toThrow(/contact grid/);
  });
});
