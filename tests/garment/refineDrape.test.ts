import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_FINE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { refineDrape } from "@/lib/garment/refineDrape";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { DrapeRequest } from "@/types/drape";
import { foldedHinges } from "./foldedHinges";
import { garmentCrossings } from "./garmentCrossings";

// 2026-12-09: the finished drape is cut again at 10 mm. The first try left saw-teeth along every seam: pieces wound apart, read as folded.
// Later that day, cut at 7.5 mm: silk on the bare torso tangled (1658 crossings, over 90 s) because the hands that hold the sleeves open
// while the tee falls, gone by its end, came back at full size inside the fallen sleeves.

const female = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const REQUESTS: [string, DrapeRequest][] = [
  ["slim V-neck tee in jersey", { spec: { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit: "slim", neckline: "vneck" } }, fabric: "jersey", mannequin: female }],
  ["tee on the dress form", { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } }],
  ["silk dress", { spec: applyGarmentKind(DEFAULT_SPEC, "dress"), fabric: "silk", mannequin: female }],
  ["linen skirt", { spec: applyGarmentKind(DEFAULT_SPEC, "skirt"), fabric: "linen", mannequin: female }],
  ["silk tee on the bare torso", { spec: DEFAULT_SPEC, fabric: "silk", mannequin: { kind: "form", gender: "male", display: "torso", pose: "relaxed" } }],
  ["denim trousers", { spec: applyGarmentKind(DEFAULT_SPEC, "pants"), fabric: "denim", mannequin: { ...female, gender: "male" } }],
];

describe("the finer final cloth", () => {
  it.each(REQUESTS)("%s: seams lie as smoothly as on the coarse cloth, and no cloth goes through cloth", (_, request) => {
    const settled = settleGarment(request);
    const wearer = wearerOf(request.spec, request.mannequin);
    const fine = refineDrape(sewnGarmentOf(request.spec, wearer), settled.state, wearer, request.fabric);
    const coarse = foldedHinges(settled.positions, settled.mesh.triangles, settled.mesh.isSeam);
    const refined = foldedHinges(fine.state.positions, fine.mesh.triangles, fine.mesh.isSeam);
    expect(fine.state.elapsed).toBeGreaterThanOrEqual(DRAPE_FINE_SECONDS);
    expect(fine.state.elapsed).toBeLessThan(DRAPE_FINE_SECONDS + DRAPE_SUBSTEP);
    expect(fine.state.previous.some((value, index) => Math.abs(value - fine.state.positions[index]) > 1e-8)).toBe(true);
    expect(refined.atSeams).toBeLessThanOrEqual(Math.max(2, coarse.atSeams));
    expect(garmentCrossings(fine.state.positions, fine.mesh.triangles)).toBe(0);
  }, 1_800_000);
});
