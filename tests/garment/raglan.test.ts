import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { Neckline } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

type Settled = ReturnType<typeof settleGarment>;
const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const BODY: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };

/** The particles along a piece's edge, in order. */
const along = ({ design, cut }: Settled, key: string, edge: string) => {
  const k = design.pieces.findIndex((piece) => piece.key === key);
  return cut.edges[k][edge].map((local) => cut.panels[k].particleOf[local]);
};
/** The widest gap (m) between two edges sewn together, at five matching fractions along them. */
const seamGap = (settled: Settled, a: number[], b: number[]) => Math.max(...[0, 0.25, 0.5, 0.75, 1].map((f) => {
  const [p, q] = [a[Math.round(f * (a.length - 1))], b[Math.round(f * (b.length - 1))]];
  return Math.hypot(...([0, 1, 2].map((axis) => settled.positions[p * 3 + axis] - settled.positions[q * 3 + axis]) as [number, number, number]));
}));

// E1 raglan: no shoulder seams, each sleeve sewn to the front and back from the neck to the underarm, the band over its top.
// Not here (2026-12-20), as on a set-in tee: long poplin sleeves on the full body (set in: 5 crossings at 58 cm), and long cuffed
// sleeves on the full body (set in: 5 at 62 cm jersey; raglan: 28 at 58 cm). Both are open for the cuffs (E1), not raglan alone.
describe.each([
  { name: "crew, short, jersey, form", neckline: "crew" as Neckline, sleeve: 22, fabric: "jersey" as FabricId, mannequin: FORM, hasCuffs: false },
  { name: "crew, long, jersey, form", neckline: "crew" as Neckline, sleeve: 58, fabric: "jersey" as FabricId, mannequin: FORM, hasCuffs: false },
  { name: "crew, long, cuffed, jersey, form", neckline: "crew" as Neckline, sleeve: 58, fabric: "jersey" as FabricId, mannequin: FORM, hasCuffs: true },
  { name: "crew, long, jersey, full body", neckline: "crew" as Neckline, sleeve: 62, fabric: "jersey" as FabricId, mannequin: BODY, hasCuffs: false },
  { name: "crew, long, poplin, form", neckline: "crew" as Neckline, sleeve: 58, fabric: "poplin" as FabricId, mannequin: FORM, hasCuffs: false },
  { name: "V-neck, short, jersey, form", neckline: "vneck" as Neckline, sleeve: 22, fabric: "jersey" as FabricId, mannequin: FORM, hasCuffs: false },
])("a raglan tee, $name", ({ neckline, sleeve, fabric, mannequin, hasCuffs }) => {
  let settled: Settled;

  it("drapes finite, with no cloth through cloth", () => {
    const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve }, style: { ...DEFAULT_SPEC.style, neckline, sleeveStyle: "raglan" as const, hasCuffs } };
    settled = settleGarment({ spec, fabric, mannequin });
    expect(settled.design.seams.some(({ a: [, edge] }) => edge.startsWith("shoulder"))).toBe(false);
    expect(settled.positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(settled.positions, settled.mesh.triangles)).toBe(0);
  }, 600000);

  it("its raglan seams and the band over the sleeve tops are closed, the band high on the neck above the bust", () => {
    for (const side of ["Left", "Right"]) {
      expect(seamGap(settled, along(settled, "front", `raglan${side}`), along(settled, `sleeve${side}`, "raglanFront"))).toBeLessThan(0.003);
      expect(seamGap(settled, along(settled, "back", `raglan${side}`), along(settled, `sleeve${side}`, "raglanBack"))).toBeLessThan(0.003);
    }
    const band = along(settled, "neckband", "part1").map((v) => settled.positions[v * 3 + 1]);
    expect(Math.min(...band)).toBeGreaterThan(settled.mannequin.landmarks.bustY + 0.1);
  });
});
