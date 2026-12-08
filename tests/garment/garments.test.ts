import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SUBSTEP } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentKind } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const BODY: MannequinSettings = { kind: "body", gender: "male", display: "full", pose: "relaxed" };
const WOMAN: MannequinSettings = { ...BODY, gender: "female" };
const CASES: [GarmentKind, FabricId, string, MannequinSettings][] = [
  ["skirt", "jersey", "a dress form", FORM],
  ["skirt", "denim", "a woman", WOMAN],
  ["pants", "jersey", "a man", BODY],
  ["pants", "satin", "a woman", WOMAN],
  ["dress", "jersey", "a dress form", FORM],
  ["tee", "jersey", "a man", BODY],
  ["tee", "jersey", "a man with crossed arms", { ...BODY, pose: "crossed" }],
];

// The CLO plan, stage 1 (docs/research/clo3d-plan.md): every garment goes through the same code.
describe.each(CASES)("%s in %s on %s", (kind, fabric, _, mannequin) => {
  const spec = applyGarmentKind(DEFAULT_SPEC, kind);
  const { cut, loose, design, arranged } = sewnGarmentOf(spec, wearerOf(spec, mannequin));
  const { mesh, positions: p, state } = settleGarment({ spec, fabric, mannequin });

  it("is drawn together by its threads: every seam is closed before it is sewn", () => {
    const { a, b } = cut.threads;
    const open = Array.from(a, (from, s) => Math.hypot(...[0, 1, 2].map((axis) => loose[from * 3 + axis] - loose[b[s] * 3 + axis])));
    expect(Math.max(...open)).toBeLessThan(0.012);
  });

  it("starts as flat cloth wrapped round the body, unstretched", () => {
    cut.panels.forEach(({ points, triangles }, k) => {
      for (let t = 0; t < triangles.length; t += 3) {
        const [i, j] = [triangles[t], triangles[t + 1]], [u, v] = [(cut.first[k] + i) * 3, (cut.first[k] + j) * 3];
        const wrapped = Math.hypot(arranged[u] - arranged[v], arranged[u + 1] - arranged[v + 1], arranged[u + 2] - arranged[v + 2]);
        // A chord is a hair shorter than its arc.
        expect(wrapped / Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y)).toBeCloseTo(1, 1);
      }
    });
  });

  it("comes to rest without passing through itself", () => {
    expect(garmentCrossings(p, mesh.triangles)).toBe(0);
    expect(p.reduce((most, value, i) => Math.max(most, Math.abs(value - state.previous[i]) / DRAPE_SUBSTEP), 0)).toBeLessThan(0.5);
  });

  it("stays up where it is worn", () => {
    const band = design.pieces.findIndex((piece) => piece.finish === "band");
    const height = (at: (local: number) => number) => cut.panels[band].points.reduce((sum, __, local) => sum + at(local), 0) / cut.panels[band].points.length;
    const worn = height((local) => p[cut.panels[band].particleOf[local] * 3 + 1]), put = height((local) => arranged[(cut.first[band] + local) * 3 + 1]);
    // Bands used to slide from the waist to the hips; a neckband settles onto the neckline, a little below where it starts.
    expect(Math.abs(worn - put)).toBeLessThan(kind === "tee" || kind === "dress" ? 0.06 : 0.02);
  });
}, 120000);
