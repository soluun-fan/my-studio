import { describe, expect, it } from "vitest";
import { DRAPE_FINE_BEND_PASSES, DRAPE_FINE_DISTANCE, DRAPE_PARTICLE_DISTANCE, DRAPE_SUBSTEP } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { meshPolygon } from "@/lib/drape/meshPolygon";
import { stepDrape } from "@/lib/drape/stepDrape";
import { elastica } from "./elastica";
import { rectangleOutline } from "./rectangleOutline";

/** Degrees off the exact strip a mesh may droop (a strip a few triangles long can't take the elastica's curve exactly). */
const TOLERANCE = 4;

/** A 4 cm wide poplin strip with bending length `bending` (m), clamped level along 3 cm and overhanging `overhang`; its droop after 3 s. */
function droop(spacing: number, passes: number, bending: number, overhang: number) {
  const fabric = { ...FABRIC_PRESETS.poplin, bendingLengthCm: bending * 100 };
  const { points, triangles } = meshPolygon(rectangleOutline(-0.03, 0, overhang + 0.03, 0.04, spacing), spacing);
  const count = points.length, flags = () => new Uint8Array(count);
  const positions = new Float64Array(count * 3);
  points.forEach((point, i) => positions.set([point.x, 1, point.y], i * 3));
  const corners = new Float64Array(triangles.length * 2);
  triangles.forEach((id, k) => corners.set([points[id].x, points[id].y], k * 2));
  const mesh = { positions, triangles: Uint32Array.from(triangles), corners, layers: new Float64Array(count).fill(1), isBodice: flags(), isSeam: flags(), isRib: flags() };
  const state = createDrapeState(mesh, fabric);
  state.elapsed = 1; // already sewn: no ramp
  state.bendPasses = passes;
  points.forEach((point, i) => { if (point.x < 1e-6) state.inverseMass[i] = 0; });
  const nothing = { field: null, limbs: [], holdsSleeves: false };
  for (let s = 0; s < Math.round(3 / DRAPE_SUBSTEP); s++) stepDrape(state, nothing, DRAPE_SUBSTEP);
  const tip = points.flatMap((point, i) => (point.x > overhang - 1e-6 ? [i] : []));
  const mean = (axis: number) => tip.reduce((sum, i) => sum + state.positions[i * 3 + axis], 0) / tip.length;
  return (Math.atan2(1 - mean(1), mean(0)) * 180) / Math.PI;
}

describe("bending matches Peirce's cantilever (ASTM D1388) on the coarse and the fine cloth", () => {
  it("the reference strip droops 41.5° at an overhang of twice its bending length", () => {
    expect(elastica(0.05, 0.025)).toBeCloseTo(41.5, 0);
  });

  it.each([[0.016, 0.06], [0.025, 0.06]])("coarse cloth, bending length %s m, overhang %s m", (bending, overhang) => {
    expect(Math.abs(droop(DRAPE_PARTICLE_DISTANCE, 1, bending, overhang) - elastica(overhang, bending))).toBeLessThan(TOLERANCE);
  }, 60000);

  // 2026-12-09: one pass per substep let stiff cloth on the fine mesh droop 48° instead of 41.5°, so finer cloth rippled.
  it.each([[0.011, 0.022], [0.016, 0.06], [0.025, 0.05]])("fine cloth, bending length %s m, overhang %s m", (bending, overhang) => {
    expect(Math.abs(droop(DRAPE_FINE_DISTANCE, DRAPE_FINE_BEND_PASSES, bending, overhang) - elastica(overhang, bending))).toBeLessThan(TOLERANCE);
  }, 60000);
});
