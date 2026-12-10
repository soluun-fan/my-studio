import { describe, expect, it } from "vitest";
import { DRAPE_SUBSTEP } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { grainStrain } from "@/lib/drape/grainStrain";
import { meshPolygon } from "@/lib/drape/meshPolygon";
import { stepDrape } from "@/lib/drape/stepDrape";
import type { FabricId } from "@/types/fabric";
import { rectangleOutline } from "./rectangleOutline";

/**
 * A width × height sheet hanging free of any mannequin, its outline sampled like a pattern piece's.
 * `place` maps a flat point to where it starts; by default the sheet hangs flat in the x–y plane.
 */
function sheet(fabric: FabricId, width: number, height: number, place = (x: number, y: number) => [x, 10 - y, 0]) {
  const { points, triangles } = meshPolygon(rectangleOutline(0, 0, width, height, 0.015), 0.015);
  const count = points.length;
  const positions = new Float64Array(count * 3);
  points.forEach((point, i) => positions.set(place(point.x, point.y), i * 3));
  const corners = new Float64Array(triangles.length * 2);
  triangles.forEach((id, k) => corners.set([points[id].x, points[id].y], k * 2));
  const flags = () => new Uint8Array(count);
  const mesh = { positions, triangles: Uint32Array.from(triangles), corners, layers: new Float64Array(count).fill(1), isBodice: flags(), isSeam: flags(), isRib: flags() };
  const state = createDrapeState(mesh, FABRIC_PRESETS[fabric]);
  state.elapsed = 1; // already sewn: no ramp
  return { state, points };
}
const nothing = { field: null, limbs: [], holdsSleeves: false };
const run = (state: ReturnType<typeof sheet>["state"], seconds: number) => {
  for (let s = 0; s < Math.round(seconds / DRAPE_SUBSTEP); s++) stepDrape(state, nothing, DRAPE_SUBSTEP);
};

describe("fabric behaviour", () => {
  it.each(["poplin", "silk", "jersey"] as FabricId[])(
    "%s hanging from its top edge stretches no further than its lock-up limit (no rubbery sag)", (fabric) => {
      const { state, points } = sheet(fabric, 0.4, 0.7);
      points.forEach((point, i) => { if (point.y < 1e-6) state.inverseMass[i] = 0; });
      run(state, 2);
      let lowest = Infinity;
      for (let i = 0; i < points.length; i++) lowest = Math.min(lowest, state.positions[i * 3 + 1]);
      expect(10 - lowest).toBeLessThan(0.7 * FABRIC_PRESETS[fabric].warpLimit);
    }, 60000);

  it.each(["poplin", "silk", "jersey"] as FabricId[])("%s hangs no longer than its own stiffness allows, not the solver's 3%% more", (fabric) => {
    const { state, points } = sheet(fabric, 0.4, 0.7);
    points.forEach((point, i) => { if (point.y < 1e-6) state.inverseMass[i] = 0; });
    run(state, 2);
    const hem = points.flatMap((point, i) => (point.y > 0.7 - 1e-6 ? [10 - state.positions[i * 3 + 1]] : []));
    const { gsm, warpStiffness } = FABRIC_PRESETS[fabric];
    const own = ((gsm / 1000) * 9.81 * 0.7) / 2 / warpStiffness;
    expect(hem.reduce((sum, length) => sum + length, 0) / hem.length / 0.7 - 1).toBeLessThan(own + 0.005);
  }, 60000);

  it("buckles out of plane when pushed together instead of squashing like rubber", () => {
    const { state, points } = sheet("poplin", 0.3, 0.1);
    // Ends pinned 10% closer together than the cloth is long, with a whisker of out-of-plane noise to break symmetry.
    points.forEach((point, i) => {
      state.positions[i * 3] = point.x * 0.9;
      state.positions[i * 3 + 2] = 1e-4 * Math.sin(point.x * 97 + point.y * 31);
      if (point.x < 1e-6 || point.x > 0.3 - 1e-6) state.inverseMass[i] = 0;
    });
    state.previous.set(state.positions);
    run(state, 2);
    const { triangles, restInverse } = state.grain;
    let weft = 0, bulge = 0;
    for (let t = 0; t < triangles.length / 3; t++) weft += grainStrain(state.positions, triangles[t * 3], triangles[t * 3 + 1], triangles[t * 3 + 2], restInverse, t * 4)[0];
    for (let i = 0; i < points.length; i++) bulge = Math.max(bulge, Math.abs(state.positions[i * 3 + 2]));
    // Squashed flat it would stay at 0.90 with no bulge. It ripples out of plane and takes up most of the slack; at 15 mm
    // spacing the ripples cannot get short enough to take all of it (finer particle distance can).
    expect(weft / (triangles.length / 3)).toBeGreaterThan(0.93);
    expect(bulge).toBeGreaterThan(0.007);
  }, 60000);

  it.each(["jersey", "poplin"] as FabricId[])("%s hung from a curved rail keeps its curve all the way down", (fabric) => {
    // Gravity holds every warp thread plumb, so a sheet hung from a curved rail stays curved (a cylinder). Bending only
    // lets it open a little at the free hem; if bending outweighed gravity the hem would flatten (or bow) instead.
    const radius = 0.2, width = 0.5;
    const { state, points } = sheet(fabric, width, 0.5, (x, y) => [radius * Math.sin(x / radius), 10 - y, radius * Math.cos(x / radius)]);
    points.forEach((point, i) => { if (point.y < 1e-6) state.inverseMass[i] = 0; });
    run(state, 2);
    const hem = points.flatMap((point, i) => (point.y > 0.5 - 0.008 ? [state.positions[i * 3 + 2]] : []));
    const depth = (values: number[]) => Math.max(...values) - Math.min(...values);
    const railDepth = radius * (1 - Math.cos(width / 2 / radius));
    expect(depth(hem)).toBeGreaterThan(railDepth * 0.85);
  }, 60000);
});
