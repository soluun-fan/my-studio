import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { SleeveStyle } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

type Settled = ReturnType<typeof settleGarment>;

/** A tee with the given sleeve, settled on the female form with arms. */
function drape(sleeveStyle: SleeveStyle): Settled {
  const spec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, sleeveStyle } };
  return settleGarment({ spec, fabric: "jersey", mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } });
}

/** The left sleeve's particles (world positions, m). */
function sleevePoints({ design, cut, positions }: Settled, key = "sleeveLeft") {
  const k = design.pieces.findIndex((piece) => piece.key === key);
  return Array.from(cut.panels[k].particleOf, (v) => [0, 1, 2].map((axis) => positions[v * 3 + axis]));
}

/** An edge's length (m) as it hangs, through its points in order. */
function hangingLength({ design, cut, positions }: Settled, key: string, edge: string) {
  const k = design.pieces.findIndex((piece) => piece.key === key);
  const points = cut.edges[k][edge].map((local) => cut.panels[k].particleOf[local]);
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.hypot(...([0, 1, 2].map((axis) => positions[points[i] * 3 + axis] - positions[points[i - 1] * 3 + axis]) as [number, number, number]));
  return length;
}

/** How far (m) the sleeve's cloth reaches from the arm's axis, at most, within `band` m below its highest point. */
function capBulge(settled: Settled, band = 0.06) {
  const [arm] = settled.mannequin.arms.filter(({ side }) => side === 1);
  const axis = arm.elbow.clone().sub(arm.joint).normalize(), points = sleevePoints(settled);
  const top = Math.max(...points.map(([, y]) => y));
  return Math.max(...points.filter(([, y]) => y > top - band).map(([x, y, z]) => {
    const d = [x - arm.joint.x, y - arm.joint.y, z - arm.joint.z], along = d[0] * axis.x + d[1] * axis.y + d[2] * axis.z;
    return Math.hypot(d[0] - along * axis.x, d[1] - along * axis.y, d[2] - along * axis.z);
  }));
}

// Each style must sew and hang like the tee's own sleeve (0 crossings), and look like itself, measured against set in.
describe("sleeve styles on the female form, jersey (photo plan E1)", () => {
  const settled = {} as Record<SleeveStyle, Settled>;
  const top = (style: SleeveStyle) => Math.max(...sleevePoints(settled[style]).map(([, y]) => y));

  it.each(["setIn", "dropShoulder", "puff", "bell"] as const)("%s drapes finite, with no cloth through cloth", (style) => {
    settled[style] = drape(style);
    const { positions, mesh } = settled[style];
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  }, 400000);

  it("a dropped shoulder's sleeve starts at least 3 cm further down the arm", () => {
    expect(top("setIn") - top("dropShoulder")).toBeGreaterThan(0.03);
  });

  it("a puff's cap stands further off the arm than a set-in one, and no lower", () => {
    expect(capBulge(settled.puff)).toBeGreaterThan(capBulge(settled.setIn) + 0.008);
    expect(top("puff")).toBeGreaterThan(top("setIn") - 0.003);
  });

  it("a bell's hem hangs at least 1.4 times as wide round as a set-in one's", () => {
    expect(hangingLength(settled.bell, "sleeveLeft", "hem")).toBeGreaterThan(1.4 * hangingLength(settled.setIn, "sleeveLeft", "hem"));
  });
});
