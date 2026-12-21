import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { garmentCrossings } from "./garmentCrossings";

type Settled = ReturnType<typeof settleGarment>;

/** How far (m) down its arm, from the shoulder joint, an edge's points lie on average. */
function downArm({ design, cut, positions, mannequin }: Settled, key: string, edge: string) {
  const arm = mannequin.arms.find(({ side }) => (key.endsWith("Left") ? side === 1 : side !== 1))!;
  const axis = arm.elbow.clone().sub(arm.joint).normalize(), k = design.pieces.findIndex((piece) => piece.key === key);
  const points = cut.edges[k][edge].map((local) => cut.panels[k].particleOf[local]);
  return points.reduce((sum, v) => sum + (positions[v * 3] - arm.joint.x) * axis.x + (positions[v * 3 + 1] - arm.joint.y) * axis.y + (positions[v * 3 + 2] - arm.joint.z) * axis.z, 0) / points.length;
}

/** An edge's length (m) as it hangs, through its points in order. */
function hangingLength({ design, cut, positions }: Settled, key: string, edge: string) {
  const k = design.pieces.findIndex((piece) => piece.key === key);
  const points = cut.edges[k][edge].map((local) => cut.panels[k].particleOf[local]);
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.hypot(...([0, 1, 2].map((axis) => positions[points[i] * 3 + axis] - positions[points[i - 1] * 3 + axis]) as [number, number, number]));
  return length;
}

// E1: a rib cuff sewn to each sleeve's hem, short and long, on the female form with arms in jersey.
describe.each([{ name: "short sleeve", sleeve: DEFAULT_SPEC.measurements.sleeve }, { name: "very short sleeve", sleeve: 18 }, { name: "long sleeve", sleeve: 58 }])("rib cuffs, $name", ({ sleeve }) => {
  let settled: Settled;

  it("drape finite, with no cloth through cloth", () => {
    const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve }, style: { ...DEFAULT_SPEC.style, hasCuffs: true } };
    settled = settleGarment({ spec, fabric: "jersey", mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } });
    const { positions, mesh, design } = settled;
    expect(design.pieces.map(({ key }) => key)).toEqual(expect.arrayContaining(["cuffLeft", "cuffRight"]));
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  }, 400000);

  it("each cuff hangs on below its sleeve, stretched onto the hem but not past it", () => {
    for (const side of ["Left", "Right"]) {
      // Its free edge hangs on down the arm past the sewn one (folded 5 cm deep), not turned up into the sleeve.
      expect(downArm(settled, `cuff${side}`, "top") - downArm(settled, `cuff${side}`, "part0")).toBeGreaterThan(0.03);
      const sewn = hangingLength(settled, `cuff${side}`, "part0"), hem = hangingLength(settled, `sleeve${side}`, "hem");
      expect(sewn / hem).toBeGreaterThan(0.9);
      expect(sewn / hem).toBeLessThan(1.1);
    }
  });
});

// E1 bishop: a full sleeve gathered into its cuff. On the form's short arms a 62 cm poplin one hung past the hand and crossed
// the bodice; on the full body even 70 cm is clean, so the long case is checked there.
describe.each([
  { name: "58 cm, jersey, form", sleeve: 58, fabric: "jersey" as const, display: "shoulders" as const, kind: "form" as const },
  { name: "58 cm, poplin, form", sleeve: 58, fabric: "poplin" as const, display: "shoulders" as const, kind: "form" as const },
  { name: "66 cm, poplin, full body", sleeve: 66, fabric: "poplin" as const, display: "full" as const, kind: "body" as const },
])("a bishop sleeve, $name", ({ sleeve, fabric, display, kind }) => {
  let settled: Settled;

  it("drapes finite, with no cloth through cloth", () => {
    const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve }, style: { ...DEFAULT_SPEC.style, sleeveStyle: "bishop" as const } };
    settled = settleGarment({ spec, fabric, mannequin: { kind, gender: "female", display, pose: "relaxed" } });
    expect(settled.positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(settled.positions, settled.mesh.triangles)).toBe(0);
  }, 400000);

  it("its hem is gathered into the cuff: it hangs far shorter round than it was cut", () => {
    const k = settled.design.pieces.findIndex(({ key }) => key === "sleeveLeft");
    const cut = settled.design.pieces[k].edges.find(({ name }) => name === "hem")!.points;
    const flat = cut.slice(1).reduce((sum, point, i) => sum + Math.hypot(point.x - cut[i].x, point.y - cut[i].y), 0);
    // Measured along the folds the gathers make, so above the cuff's 1 : 1.9; an ungathered hem hangs at about its cut length.
    expect(hangingLength(settled, "sleeveLeft", "hem") / flat).toBeLessThan(0.8);
    expect(downArm(settled, "cuffLeft", "top") - downArm(settled, "cuffLeft", "part0")).toBeGreaterThan(0.03);
  });
});
