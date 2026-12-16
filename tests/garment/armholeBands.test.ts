import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { settleGarment } from "@/lib/garment/settleGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { draftSeamId } from "@/lib/sewing/draftSeamId";

const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const dress = applyGarmentKind(DEFAULT_SPEC, "dress");

describe("armhole bands of the sleeveless dress in 3D (D-45)", () => {
  it("sews one ring round each armhole: underarm, up the back, over the shoulder, down the front, its drafted length", () => {
    const pattern = draftPattern(dress);
    const design = designGarment(dress, pattern, buildMannequin(wearerOf(dress, FORM)));
    const drafted = pattern.pieces.find(({ id }) => id === "armholeBand")!.dimensions.find(({ kind }) => kind === "bandLength")!.value;
    for (const side of ["Left", "Right"]) {
      const key = `armholeBand${side}`;
      const band = design.pieces.find((piece) => piece.key === key)!;
      expect(band.pieceId).toBe("armholeBand");
      const sewn = band.edges.filter(({ name }) => name.startsWith("part"));
      expect(sewn.reduce((sum, { points }) => sum + polylineLength(points), 0) * 100).toBeCloseTo(drafted, 6);
      expect(design.seams.map(draftSeamId).filter((id) => id.startsWith(`${key}.`))).toEqual([
        `${key}.part0~back.armholeLow${side}`, `${key}.part1~back.armholeTop${side}`,
        `${key}.part2~front.armholeTop${side}`, `${key}.part3~front.armholeLow${side}`, `${key}.start~${key}.end`,
      ]);
    }
  });

  it("a tee and an off-the-shoulder dress have none", () => {
    const keysOf = (spec: typeof dress) => designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, FORM))).pieces.map(({ key }) => key);
    expect(keysOf(DEFAULT_SPEC).some((key) => key.startsWith("armholeBand"))).toBe(false);
    const offShoulder = { ...dress, style: { ...dress.style, neckline: "offShoulder" as const } };
    expect(keysOf(offShoulder).some((key) => key.startsWith("armholeBand"))).toBe(false);
  });

  it("drapes into the armholes, left and right alike, lying on the bodice as the neckband does (measured 2.3–2.5 cm)", () => {
    const { positions, design, cut } = settleGarment({ spec: dress, fabric: "jersey", mannequin: FORM });
    expect(positions.every(Number.isFinite)).toBe(true);
    const points = (key: string) => Array.from(cut.panels[design.pieces.findIndex((piece) => piece.key === key)].particleOf);
    const bodice = [...points("front"), ...points("back")];
    const farthest = (key: string) => Math.max(...points(key).map((v) => Math.min(...bodice.map((u) => Math.hypot(...[0, 1, 2].map((a) => positions[v * 3 + a] - positions[u * 3 + a]))))));
    for (const key of ["armholeBandLeft", "armholeBandRight"]) expect(farthest(key)).toBeLessThan(0.035);
    // Mirror images: the left band's mean x is the right one's, negated, within a centimetre.
    const meanX = (key: string) => points(key).reduce((sum, v) => sum + positions[v * 3], 0) / points(key).length;
    expect(Math.abs(meanX("armholeBandLeft") + meanX("armholeBandRight"))).toBeLessThan(0.01);
    expect(meanX("armholeBandLeft")).toBeGreaterThan(0.12);
  }, 600_000);
});
