import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { splitAtNotch } from "@/lib/garment/splitAtNotch";
import { designGarment } from "@/lib/garment/designGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";

const pattern = draftPattern(DEFAULT_SPEC);
const { pieces } = designGarment(DEFAULT_SPEC, pattern, buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } }));
const length = (key: string, edge: string) => polylineLength(pieces.find((piece) => piece.key === key)!.edges.find(({ name }) => name === edge)!.points);

describe("sleeve set in by its notches", () => {
  it("sews the underarm (below the notches) without ease, so the cap ease stays in the upper cap", () => {
    for (const side of ["Left", "Right"]) {
      expect(Math.abs(length("front", `armholeLow${side}`) - length(`sleeve${side}`, "capFrontLow"))).toBeLessThan(0.003);
      expect(Math.abs(length("back", `armholeLow${side}`) - length(`sleeve${side}`, "capBackLow"))).toBeLessThan(0.003);
    }
    const ease = (part: string) => length("sleeveLeft", `capFront${part}`) + length("sleeveLeft", `capBack${part}`) - length("front", `armhole${part}Left`) - length("back", `armhole${part}Left`);
    expect(ease("Top")).toBeGreaterThan(ease("Low"));
  });

  it("keeps a curve whole when no notch lies on it", () => {
    const line = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
    expect(splitAtNotch(line, [{ at: { x: 5, y: 3 }, angle: 0, count: 1 }])).toHaveLength(1);
    expect(splitAtNotch(line, [{ at: { x: 4, y: 0.1 }, angle: 0, count: 1 }]).map(polylineLength)).toEqual([4, 6]);
  });
});
