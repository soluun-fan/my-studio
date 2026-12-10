import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { grainStrain } from "@/lib/drape/grainStrain";
import { refineDrape } from "@/lib/garment/refineDrape";
import { requestWearer } from "@/lib/garment/requestWearer";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import type { DrapeRequest } from "@/types/drape";

/** Mean warp (lengthwise) stretch of the front between the chest and the waist, where the tee hangs clear of the body. */
function frontStretch(state: ReturnType<typeof refineDrape>["state"]) {
  const { positions: p, isBodice, grain: { triangles, restInverse } } = state;
  let total = 0, count = 0;
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [triangles[t * 3], triangles[t * 3 + 1], triangles[t * 3 + 2]];
    if (!isBodice[a]) continue;
    const [x, y, z] = [0, 1, 2].map((k) => (p[a * 3 + k] + p[b * 3 + k] + p[c * 3 + k]) / 3);
    if (z < 0 || Math.abs(x) > 0.13 || y < 0.95 || y > 1.15) continue;
    total += grainStrain(p, a, b, c, restInverse, t * 4)[1] - 1;
    count++;
  }
  return total / count;
}

// 2026-12-10: one pass over the grain constraints a substep left the finished tee's front stretched 5.5% by its own weight (the
// solver's error grows as stiffness × substep² / particle mass, so the fine cloth was worst). Cloth that tight cannot fold.
describe("hanging cloth stretches as its weight and stiffness say", () => {
  it("a regular jersey tee's front, below the chest, is stretched about as far as 160 g/m² pulls 250 N/m", () => {
    const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "body", gender: "male", display: "full", pose: "relaxed" } };
    const wearer = requestWearer(request);
    const settled = settleGarment(request);
    const { state } = refineDrape(sewnGarmentOf(DEFAULT_SPEC, wearer), settled.state, wearer, "jersey");
    // The cloth below is at most 40 cm long: its weight alone stretches the front 0.25%. Contact and the solver may add a little.
    const { gsm, warpStiffness } = FABRIC_PRESETS.jersey;
    expect(((gsm / 1000) * 9.81 * 0.4) / warpStiffness).toBeLessThan(0.0026);
    expect(frontStretch(state)).toBeLessThan(0.015);
  }, 240000);
});
