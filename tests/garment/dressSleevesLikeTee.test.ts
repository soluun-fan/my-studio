import { describe, expect, it } from "vitest";
import type { Vector3 } from "three";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { FabricId } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const base = applyGarmentKind(DEFAULT_SPEC, "dress");
const LONG_SLEEVED: GarmentSpec = { ...base, style: { ...base.style, dressSleeve: "long" } };
/** The tee with the same 60 cm sleeve: what a dress's sleeve must hang like. */
const LONG_TEE: GarmentSpec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve: 60 } };

/** Distance (m) from a point to the segment a–b. */
function toSegment(point: number[], a: Vector3, b: Vector3) {
  const ab = [b.x - a.x, b.y - a.y, b.z - a.z], ap = [point[0] - a.x, point[1] - a.y, point[2] - a.z];
  const t = Math.max(0, Math.min(1, (ab[0] * ap[0] + ab[1] * ap[1] + ab[2] * ap[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
  return Math.hypot(ap[0] - t * ab[0], ap[1] - t * ab[1], ap[2] - t * ab[2]);
}

/**
 * Settles the garment and measures each sleeve: crossings over the whole garment, how far (m) its cloth down to the wrist stands
 * off the arm's axis at most, its top and its hem's mean height (m).
 */
function sleevesOf(spec: GarmentSpec, fabric: FabricId) {
  const { positions, mesh, design, cut, mannequin } = settleGarment({ spec, fabric, mannequin: FORM });
  const sleeves = mannequin.arms.map((arm) => {
    const k = design.pieces.findIndex((piece) => piece.key === (arm.side === 1 ? "sleeveLeft" : "sleeveRight"));
    const points = Array.from(cut.panels[k].particleOf, (v) => [0, 1, 2].map((axis) => positions[v * 3 + axis]));
    const onArm = points.filter(([, y]) => y > arm.wrist.y);
    const hem = cut.edges[k].hem.map((local) => positions[cut.panels[k].particleOf[local] * 3 + 1]);
    return {
      off: Math.max(...onArm.map((point) => Math.min(toSegment(point, arm.joint, arm.elbow), toSegment(point, arm.elbow, arm.wrist)))),
      top: Math.max(...points.map(([, y]) => y)), hemY: hem.reduce((sum, y) => sum + y, 0) / hem.length, elbowY: arm.elbow.y,
    };
  });
  return { isFinite: positions.every(Number.isFinite), crossings: garmentCrossings(positions, mesh.triangles), sleeves };
}

// P2.1 (D-57): the dress's long sleeves sew and hang as the tee's own 60 cm sleeves do, in a knit and a woven.
describe("a long-sleeved dress on the female form (P2.1, D-57)", () => {
  it.each(["jersey", "poplin"] as FabricId[])("%s: no cloth through cloth, each sleeve hanging down its arm as the tee's", (fabric) => {
    const dress = sleevesOf(LONG_SLEEVED, fabric), tee = sleevesOf(LONG_TEE, fabric);
    expect(dress.isFinite).toBe(true);
    expect(dress.crossings).toBe(0);
    dress.sleeves.forEach((sleeve, side) => {
      // Down the arm: the hem well below the cap, past the elbow, and within 3 cm of the tee's hem.
      expect(sleeve.top - sleeve.hemY).toBeGreaterThan(0.35);
      expect(sleeve.hemY).toBeLessThan(sleeve.elbowY);
      expect(Math.abs(sleeve.hemY - tee.sleeves[side].hemY)).toBeLessThan(0.03);
      // Round it: standing off the arm no more than 1.5 cm further than the tee's sleeve does.
      expect(sleeve.off).toBeLessThan(tee.sleeves[side].off + 0.015);
    });
  }, 900_000);
});
