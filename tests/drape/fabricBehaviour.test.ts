import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SUBSTEP } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { grainStrain } from "@/lib/drape/grainStrain";
import { meshPolygon } from "@/lib/drape/meshPolygon";
import { stepDrape } from "@/lib/drape/stepDrape";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import type { FabricId } from "@/types/fabric";

/** A width × height sheet hanging in the x–y plane well above the form (which it never touches). */
function sheet(fabric: FabricId, width: number, height: number) {
  const { points, triangles } = meshPolygon([{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }], 0.015);
  const count = points.length;
  const positions = new Float64Array(count * 3);
  points.forEach((point, i) => positions.set([point.x, 10 - point.y, 0], i * 3));
  const corners = new Float64Array(triangles.length * 2);
  triangles.forEach((id, k) => corners.set([points[id].x, points[id].y], k * 2));
  const flags = () => new Uint8Array(count);
  const mesh = { positions, triangles: Uint32Array.from(triangles), corners, layers: new Float64Array(count).fill(1), isBodice: flags(), isSeam: flags(), isRib: flags() };
  const state = createDrapeState(mesh, FABRIC_PRESETS[fabric]);
  state.elapsed = 1; // already sewn: no ramp
  return { state, points };
}
const body = bodyProfile(DEFAULT_SPEC.measurements, 0.6);
const run = (state: ReturnType<typeof sheet>["state"], seconds: number) => {
  for (let s = 0; s < Math.round(seconds / DRAPE_SUBSTEP); s++) stepDrape(state, body, [], DRAPE_SUBSTEP);
};

describe("fabric behaviour", () => {
  it.each([["poplin", 0.006], ["silk", 0.01], ["jersey", 0.05]] as [FabricId, number][])(
    "%s hanging from its top edge keeps its length (no rubbery sag)", (fabric, allowance) => {
      const { state, points } = sheet(fabric, 0.4, 0.7);
      points.forEach((point, i) => { if (point.y < 1e-6) state.inverseMass[i] = 0; });
      run(state, 2);
      let lowest = Infinity;
      for (let i = 0; i < points.length; i++) lowest = Math.min(lowest, state.positions[i * 3 + 1]);
      expect(10 - lowest).toBeLessThan(0.7 * (1 + allowance));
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
});
