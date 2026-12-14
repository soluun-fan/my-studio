import { describe, expect, it } from "vitest";
import { pushOffBody } from "@/lib/cloth/pushOffBody";
import { DEFAULT_SPEC } from "@/lib/constants";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { dressingForm } from "@/lib/mannequin/dressingForm";
import { mannequinOfMesh } from "@/lib/mannequin/mannequinOfMesh";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { GarmentKind } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

/** More than the cloth ever needs to settle (substeps). */
const PLENTY = 360 * 8;
const apart = (p: Float32Array, a: number, b: number) => Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]);
const rest = (cloth: LiveCloth) => { for (let step = 0; step < PLENTY && cloth.phase !== "still"; step++) cloth.step(); };

// The CLO plan, stage 2: the garment is sewn in the browser while you watch, and can be pulled.
describe.each<GarmentKind>(["tee", "skirt", "pants"])("live %s", (kind) => {
  const spec = applyGarmentKind(DEFAULT_SPEC, kind);
  const wearer = wearerOf(spec, { kind: "body", gender: "male", display: "full", pose: "relaxed" });
  const body = meshOfMannequin(buildMannequin(wearer));
  const cloth = new LiveCloth({ spec, fabric: "jersey", wearer, body, relaxed: body });
  const { a, b } = cloth.threads;

  it("starts in separate pieces, and its threads close every seam", () => {
    const start = cloth.frame();
    expect(start.phase).toBe("sewing");
    expect(Math.max(...Array.from(a, (from, i) => apart(start.positions, from, b[i])))).toBeGreaterThan(0.03);
    let sewn = start.positions;
    for (let step = 0; step < PLENTY && cloth.phase === "sewing"; step++) { sewn = cloth.frame().positions; cloth.step(); }
    expect(cloth.phase).toBe("falling");
    expect(Math.max(...Array.from(a, (from, i) => apart(sewn, from, b[i])))).toBeLessThan(0.016);
  }, 60000);

  it("follows a hand, never into the body, and falls back when it is let go", () => {
    rest(cloth);
    const { positions: before } = cloth.frame();
    const front = cloth.parts[0];
    // The lowest point of the front piece: free cloth at the hem.
    const held = front.first + Array.from({ length: front.count }, (_, k) => k).reduce((low, k) => (before[(front.first + k) * 3 + 1] < before[(front.first + low) * 3 + 1] ? k : low), 0);
    const spot = [0, 1, 2].map((axis) => before[held * 3 + axis]);
    cloth.grab(held);
    cloth.drag([spot[0], spot[1] + 0.05, spot[2] + 0.15]);
    for (let step = 0; step < 360; step++) cloth.step();
    const pulled = cloth.frame().positions;
    expect(pulled[held * 3 + 2] - spot[2]).toBeGreaterThan(0.1);
    // Now push it straight into the body.
    cloth.drag([spot[0], spot[1] + 0.05, 0]);
    for (let step = 0; step < 360; step++) cloth.step();
    const { field } = dressingForm(wearer, mannequinOfMesh(body), mannequinOfMesh(body));
    const deepest = (p: Float32Array) => {
      let most = 0;
      for (let v = 0; v < p.length / 3; v++) {
        const point = Float64Array.from(p.subarray(v * 3, v * 3 + 3)), was = point.slice();
        if (pushOffBody(point, 0, field)) most = Math.max(most, Math.hypot(point[0] - was[0], point[1] - was[1], point[2] - was[2]));
      }
      return most;
    };
    // Cloth rests 5 mm off the body: less than that is still outside it.
    expect(deepest(cloth.frame().positions)).toBeLessThan(0.005);
    cloth.release();
    rest(cloth);
    const { positions: after } = cloth.frame();
    expect(after.every(Number.isFinite)).toBe(true);
    expect(after[held * 3 + 2]).toBeLessThan(pulled[held * 3 + 2] - 0.05);
  }, 60000);

  it("changes cloth where it hangs", () => {
    cloth.changeFabric({ fabric: "satin" });
    expect(cloth.phase).toBe("falling");
    for (let step = 0; step < 720; step++) cloth.step();
    const { positions } = cloth.frame();
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(Math.max(...Array.from(a, (from, i) => apart(positions, from, b[i])))).toBeLessThan(0.001);
  }, 60000);
});

// 2026-12-09: these three passed through themselves (20, 8 and 5 times) while the finished garment's check was still red.
describe("live cloth does not pass through itself", () => {
  it.each([
    ["pants", "satin", { kind: "body", gender: "female", display: "full", pose: "relaxed" }],
    ["tee", "satin", { kind: "body", gender: "female", display: "full", pose: "relaxed" }],
    ["tee", "jersey", { kind: "body", gender: "male", display: "full", pose: "crossed" }],
  ] as const)("%s in %s", (kind, fabric, mannequin) => {
    const spec = applyGarmentKind(DEFAULT_SPEC, kind), wearer = wearerOf(spec, mannequin);
    const body = meshOfMannequin(buildMannequin(wearer)), relaxed = meshOfMannequin(buildMannequin({ ...wearer, mannequin: { ...mannequin, pose: "relaxed" } }));
    const cloth = new LiveCloth({ spec, fabric, wearer, body, relaxed });
    rest(cloth);
    // Frames show separate pieces: points sewn together lie in the same spot, and count as one again here.
    const { positions } = cloth.frame(), spots = new Map<string, number>();
    const sewn = Array.from({ length: positions.length / 3 }, (_, v) => { const spot = positions.subarray(v * 3, v * 3 + 3).join(); if (!spots.has(spot)) spots.set(spot, v); return spots.get(spot)!; });
    expect(garmentCrossings(Float64Array.from(positions), cloth.parts.flatMap(({ first, index }) => index.map((v) => sewn[first + v])))).toBe(0);
  }, 60000);
});

// 2026-12-09: points of the sleeves once stayed behind, held fast, and drew the cloth out into spikes over 5 times its length.
it("the live ruffle top comes to rest without spikes in its sleeves", () => {
  const wearer = wearerOf(DEFAULT_SPEC, { kind: "body", gender: "female", display: "full", pose: "relaxed" }), body = meshOfMannequin(buildMannequin(wearer));
  const cloth = new LiveCloth({ spec: DEFAULT_SPEC, fabric: "jersey", wearer, body, relaxed: body, construction: "ruffle" });
  rest(cloth);
  const { positions } = cloth.frame();
  for (const { key, first, index, uv } of cloth.parts) {
    if (!key.startsWith("sleeve")) continue;
    const longest = index.reduce((most, v, k) => {
      const next = index[k % 3 === 2 ? k - 2 : k + 1];
      return Math.max(most, apart(positions, first + v, first + next) / Math.hypot(uv[v * 2] - uv[next * 2], uv[v * 2 + 1] - uv[next * 2 + 1]));
    }, 0);
    expect(longest).toBeLessThan(2.5);
  }
}, 90000);
