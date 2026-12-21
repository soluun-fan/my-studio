import { describe, expect, it } from "vitest";
import type { Vector3 } from "three";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { FabricId } from "@/types/fabric";
import { garmentCrossings } from "./garmentCrossings";

const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const base = applyGarmentKind(DEFAULT_SPEC, "dress");
const LONG_SLEEVED = { ...base, style: { ...base.style, dressSleeve: "long" as const } };

/** Distance (m) from a point to the segment a–b. */
function toSegment(point: number[], a: Vector3, b: Vector3) {
  const ab = [b.x - a.x, b.y - a.y, b.z - a.z], ap = [point[0] - a.x, point[1] - a.y, point[2] - a.z];
  const t = Math.max(0, Math.min(1, (ab[0] * ap[0] + ab[1] * ap[1] + ab[2] * ap[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
  return Math.hypot(ap[0] - t * ab[0], ap[1] - t * ab[1], ap[2] - t * ab[2]);
}

// P2.1 (D-57): the dress's long sleeves sew and hang as the tee's do, in a knit and a woven.
describe("a long-sleeved dress on the female form (P2.1, D-57)", () => {
  it.each(["jersey", "poplin"] as FabricId[])("%s: no cloth through cloth, each sleeve hanging down its arm", (fabric) => {
    const { positions, mesh, design, cut, mannequin } = settleGarment({ spec: LONG_SLEEVED, fabric, mannequin: FORM });
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
    for (const arm of mannequin.arms) {
      const k = design.pieces.findIndex((piece) => piece.key === (arm.side === 1 ? "sleeveLeft" : "sleeveRight"));
      const points = Array.from(cut.panels[k].particleOf, (v) => [0, 1, 2].map((axis) => positions[v * 3 + axis]));
      // Round the arm: every point down to the wrist within 9 cm of the upper or lower arm's axis. The 60 cm sleeve hangs on past
      // the form's wrist, as the tee's own 60 cm sleeve does (probe 2026-12-21: both hems at 0.80 m, wrist 0.95 m, same reach).
      const onArm = points.filter(([, y]) => y > arm.wrist.y);
      const off = Math.max(...onArm.map((point) => Math.min(toSegment(point, arm.joint, arm.elbow), toSegment(point, arm.elbow, arm.wrist))));
      expect(off).toBeLessThan(0.09);
      // Down it: the 60 cm sleeve's hem ends well below the cap, past the elbow.
      const hem = cut.edges[k].hem.map((local) => positions[cut.panels[k].particleOf[local] * 3 + 1]);
      const hemY = hem.reduce((sum, y) => sum + y, 0) / hem.length;
      expect(Math.max(...points.map(([, y]) => y)) - hemY).toBeGreaterThan(0.35);
      expect(hemY).toBeLessThan(arm.elbow.y);
    }
  }, 900_000);
});
