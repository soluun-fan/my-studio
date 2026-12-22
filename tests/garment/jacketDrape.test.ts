import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { FabricId } from "@/types/fabric";
import type { StyleOptions } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// D-60: the casual jacket worn closed on the dress form, in the forms photos open: a zip front with a rib neck, a stand, a denim jacket's
// buttoned front with its shirt collar and pocket, a bomber's ribs.
const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const base = applyGarmentKind(DEFAULT_SPEC, "jacket");
const CASES: [string, FabricId, Partial<StyleOptions>][] = [
  ["zip front, rib neck", "poplin", { closure: "zip" }],
  ["buttoned, shirt collar, pocket", "denim", { collar: "shirt", hasPocket: true }],
  ["zip front, stand collar", "wool", { closure: "zip", collar: "mandarin" }],
  ["bomber", "poplin", { closure: "zip", hasCuffs: true }],
];

describe.each(CASES)("a jacket: %s, in %s", (_, fabric, style) => {
  const { positions, mesh, design, cut } = settleGarment({ spec: { ...base, style: { ...base.style, ...style } }, fabric, mannequin: FORM });
  const pointsOf = (key: string) => Array.from(cut.panels[design.pieces.findIndex((piece) => piece.key === key)].particleOf, (v) => [0, 1, 2].map((axis) => positions[v * 3 + axis]));

  it("settles with no cloth through cloth", () => {
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  });

  it("is worn closed down centre front, on the shoulders", () => {
    // Its closure hangs in front, near the middle, all the way down.
    for (const [x, , z] of pointsOf("placketUnder")) {
      expect(Math.abs(x)).toBeLessThan(0.05);
      expect(z).toBeGreaterThan(0);
    }
    const ys = pointsOf("back").map(([, y]) => y);
    expect(Math.max(...ys)).toBeGreaterThan(1.38);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(0.45);
  });
}, 900_000);
