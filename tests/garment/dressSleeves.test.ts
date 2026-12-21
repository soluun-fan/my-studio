import { describe, expect, it } from "vitest";
import type { Vector3 } from "three";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { DRESS_SLEEVE_LENGTHS_CM } from "@/lib/pattern/dressSleeveLengths";
import type { FabricId } from "@/types/fabric";
import { garmentCrossings } from "./garmentCrossings";

const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const BODY = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const base = applyGarmentKind(DEFAULT_SPEC, "dress");
const LONG_SLEEVED = { ...base, style: { ...base.style, dressSleeve: "long" as const } };

/** Distance (m) from a point to the segment a–b. */
function toSegment(point: number[], a: Vector3, b: Vector3) {
  const ab = [b.x - a.x, b.y - a.y, b.z - a.z], ap = [point[0] - a.x, point[1] - a.y, point[2] - a.z];
  const t = Math.max(0, Math.min(1, (ab[0] * ap[0] + ab[1] * ap[1] + ab[2] * ap[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
  return Math.hypot(ap[0] - t * ab[0], ap[1] - t * ab[1], ap[2] - t * ab[2]);
}

type Settled = ReturnType<typeof settleGarment>;
const sleeveKey = ({ side }: { side: number }) => (side === 1 ? "sleeveLeft" : "sleeveRight");
/** Where a sleeve's points hang (x, y, z in m). */
const sleevePoints = ({ positions, design, cut }: Settled, arm: { side: number }) =>
  Array.from(cut.panels[design.pieces.findIndex(({ key }) => key === sleeveKey(arm))].particleOf, (v) => [0, 1, 2].map((axis) => positions[v * 3 + axis]));
/** The farthest (m) any sleeve point above the arm's elbow or wrist lies from the upper or lower arm's axis. */
const offArm = (settled: Settled, downTo: "elbow" | "wrist") => Math.max(...settled.mannequin.arms.flatMap((arm) => sleevePoints(settled, arm).filter(([, y]) => y > arm[downTo].y)
  .map((point) => Math.min(toSegment(point, arm.joint, arm.elbow), toSegment(point, arm.elbow, arm.wrist)))));

// P2.1 (D-57): the dress's long sleeves sew and hang as the tee's do, in a knit and a woven.
describe.each(["jersey", "poplin"] as FabricId[])("a long-sleeved dress in %s (P2.1, D-57)", (fabric) => {
  it("on the form: no cloth through cloth, each sleeve hanging down its arm, as a tee's sleeve as long", () => {
    const settled = settleGarment({ spec: LONG_SLEEVED, fabric, mannequin: FORM }), { positions, mesh, design, cut, mannequin } = settled;
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
    // Round the arm: within 9 cm of its axis. The form's arm ends above the elbow (`armLimbs`); past it a long sleeve hangs plumb, away
    // from where the forearm would run, on a tee just the same (measured 2026-12-21, jersey: tee 10.0 cm, dress 10.6), so there it is held to the tee's.
    expect(offArm(settled, "elbow")).toBeLessThan(0.09);
    const tee = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve: DRESS_SLEEVE_LENGTHS_CM.long } };
    expect(offArm(settled, "wrist") - offArm(settleGarment({ spec: tee, fabric, mannequin: FORM }), "wrist")).toBeLessThan(0.01);
    for (const arm of mannequin.arms) {
      const k = design.pieces.findIndex(({ key }) => key === sleeveKey(arm));
      // Down it: the 60 cm sleeve's hem ends well below the cap, past the elbow.
      const hem = cut.edges[k].hem.map((local) => positions[cut.panels[k].particleOf[local] * 3 + 1]);
      const hemY = hem.reduce((sum, y) => sum + y, 0) / hem.length;
      expect(Math.max(...sleevePoints(settled, arm).map(([, y]) => y)) - hemY).toBeGreaterThan(0.35);
      expect(hemY).toBeLessThan(arm.elbow.y);
    }
  }, 900_000);

  it("on the whole body, whose arms are all there: within 9 cm of the arm down to the wrist", () => {
    expect(offArm(settleGarment({ spec: LONG_SLEEVED, fabric, mannequin: BODY }), "wrist")).toBeLessThan(0.09);
  }, 900_000);
});
