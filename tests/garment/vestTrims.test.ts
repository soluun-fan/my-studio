import { describe, expect, it } from "vitest";
import { vestTrimAnchors } from "@/app/(main)/studio/_features/vestTrimAnchors";
import { VEST_TRIM_GROUPS } from "@/lib/garment/vestTrimGroups";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { vestShape } from "@/lib/pattern/vestShape";
import type { DrapedPart } from "@/types/drape";

const spec = applyGarmentKind(DEFAULT_SPEC, "vest");

/**
 * An outer front laid as a grid every 1 cm, its texture the flat piece (m) and its position the same point lifted by 1 m: the
 * wearer's left half up to the shoulder, the right only below the neck (the flap).
 */
function gridFront(face: 1 | -1): DrapedPart {
  const uv: number[] = [], position: number[] = [];
  for (let x = -30; x <= 30; x++) for (let y = -2; y <= 60; y++) {
    if (x < 0 && y < 9) continue;
    uv.push((x / 100) * face, -y / 100); position.push(x / 100, 1 - y / 100, 0.1); }
  return { key: "vestOuterFront", pieceId: "vestOuterFront", uv, position } as unknown as DrapedPart;
}

describe("the хантааз's trims from the owner's model (D-99)", () => {
  it("fastens the knot button and the two side buttons where their places lie on the draped outer front, whichever way its texture runs", () => {
    const buttons = vestShape(spec).buttons;
    for (const face of [1, -1] as const) {
      const anchors = vestTrimAnchors([gridFront(face)], spec)!;
      anchors.forEach(([x, y], k) => {
        // The nearest grid point: at most half a centimetre off each way.
        expect(Math.abs(x - buttons[k].x / 100)).toBeLessThanOrEqual(0.0051);
        expect(Math.abs(y - (1 - buttons[k].y / 100))).toBeLessThanOrEqual(0.0051);
      });
    }
  });

  it("has nothing to fasten before the garment is draped, and a fastening for each button place", () => {
    expect(vestTrimAnchors([], spec)).toBeNull();
    expect(VEST_TRIM_GROUPS.map(({ button }) => button)).toEqual([0, 1, 2]);
  });
});
