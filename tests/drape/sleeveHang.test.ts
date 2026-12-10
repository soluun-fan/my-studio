import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceTrim } from "@/lib/garment/pieceTrim";
import { settleGarment } from "@/lib/garment/settleGarment";

/** How far (degrees) the last 5 cm of each sleeve stand further out than the arm inside. */
function standsOut(gender: "male" | "female", fabric: "jersey" | "denim" | "silk"): number[] {
  const { design, cut, positions, mannequin } = settleGarment({ spec: DEFAULT_SPEC, fabric, mannequin: { kind: "form", gender, display: "shoulders", pose: "relaxed" } });
  const fromDown = ([x, y, z]: number[]) => (Math.atan2(Math.hypot(x, z), -y) * 180) / Math.PI;
  const [arm] = mannequin.arms;
  const armAngle = fromDown(arm.elbow.clone().sub(arm.joint).toArray());
  return design.pieces.flatMap((piece, k) => {
    if (!piece.key.startsWith("sleeve")) return [];
    const { lines } = pieceTrim(design, cut, k), { particleOf } = cut.panels[k];
    // The middle of the cloth lying `from` to `to` metres above the hem.
    const middle = (from: number, to: number) => {
      const ring = Array.from(particleOf).filter((_, v) => lines[v * 4 + 2] >= from && lines[v * 4 + 2] < to);
      return [0, 1, 2].map((axis) => ring.reduce((sum, particle) => sum + positions[particle * 3 + axis], 0) / ring.length);
    };
    const hem = middle(0, 1e-4), above = middle(0.04, 0.0599);
    return [fromDown(hem.map((value, axis) => value - above[axis])) - armAngle];
  });
}

describe("sleeves hang along the form's arms (2026-12-09: past a short arm their hems stood up to 17° further out and looked turned up)", () => {
  it.each([["male", "jersey"], ["male", "denim"], ["male", "silk"], ["female", "jersey"], ["female", "denim"]] as const)("%s form, %s", (gender, fabric) => {
    const angles = standsOut(gender, fabric);
    expect(angles).toHaveLength(2);
    for (const angle of angles) expect(Math.abs(angle)).toBeLessThan(7);
  }, 120000);
});
