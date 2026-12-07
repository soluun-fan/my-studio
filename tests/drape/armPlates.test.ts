import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SECONDS, DRAPE_SUBSTEP, FIGURE } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { armPlateLimb } from "@/app/(main)/studio/_features/armPlateLimb";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import { buildTeeDrape } from "@/app/(main)/studio/_features/buildTeeDrape";
import { mannequinArmRig } from "@/app/(main)/studio/_features/mannequinArmRig";
import { sleeveHangFrames } from "@/app/(main)/studio/_features/sleeveHangFrames";

const pattern = draftPattern(DEFAULT_SPEC);
const drape = buildTeeDrape(DEFAULT_SPEC, pattern);
const mesh = drape.mesh!;
const plates = mannequinArmRig(bodyProfile(DEFAULT_SPEC.measurements, 0), "relaxed", sleeveHangFrames(DEFAULT_SPEC, pattern), FIGURE.male.arm)
  .map((rig) => armPlateLimb(rig, drape.profile.armpitY));

/** Mesh edges that pass through a triangle they don't touch (cloth through cloth), within 8 cm of the armpit. */
function underarmCrossings(p: Float64Array) {
  const tri = mesh.triangles, armpit = drape.profile.armpitY;
  const near = new Map<number, Set<number>>();
  const edges: [number, number][] = [];
  for (let t = 0; t < tri.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = tri[t + k], b = tri[t + ((k + 1) % 3)];
    if (a < b && Math.abs(p[a * 3 + 1] - armpit) < 0.08) edges.push([a, b]);
    for (const [x, y] of [[a, b], [b, a]]) { if (!near.has(x)) near.set(x, new Set([x])); near.get(x)!.add(y); }
  }
  const at = (v: number) => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]];
  const sub = (u: number[], v: number[]) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
  const cross = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  let count = 0;
  for (let t = 0; t < tri.length; t += 3) {
    const ids = [tri[t], tri[t + 1], tri[t + 2]];
    const [A, B, C] = ids.map(at);
    if (Math.abs(A[1] - armpit) > 0.1) continue;
    for (const [a, b] of edges) {
      if (ids.some((i) => near.get(a)!.has(i) || near.get(b)!.has(i))) continue;
      const X = at(a), d = sub(at(b), X), e1 = sub(B, A), e2 = sub(C, A);
      const h = cross(d, e2), det = dot(e1, h);
      if (Math.abs(det) < 1e-14) continue;
      const s = sub(X, A), u = dot(s, h) / det, q = cross(s, e1), v = dot(d, q) / det, along = dot(e2, q) / det;
      if (u >= 0 && v >= 0 && u + v <= 1 && along >= 0 && along <= 1) count++;
    }
  }
  return count;
}

describe("dress form arm plates", () => {
  it("hold a limp jersey sleeve open, so its underarm no longer folds through itself", () => {
    const body = bodyProfile(DEFAULT_SPEC.measurements, drape.profile.hemY - 0.12);
    const state = createDrapeState(mesh, FABRIC_PRESETS.jersey);
    for (let step = 0; step < Math.round(DRAPE_SECONDS / DRAPE_SUBSTEP); step++) stepDrape(state, body, plates, DRAPE_SUBSTEP);
    expect(underarmCrossings(state.positions)).toBe(0);
  }, 120000);
});
