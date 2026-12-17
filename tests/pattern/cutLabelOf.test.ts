import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { patternText as en } from "@/lib/i18n/en/patternText";
import { patternText as mn } from "@/lib/i18n/mn/patternText";
import { boxOutline } from "@/lib/pattern/boxOutline";
import { cutLabelOf } from "@/lib/pattern/cutLabelOf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec } from "@/types/pattern";

const spec: GarmentSpec = {
  ...DEFAULT_SPEC,
  freePieces: [{ id: "free-1", ...boxOutline("rectangle", { x: 200, y: 10 }, 30, 20), cut: "single", grainAngle: 0, allowance: 1, name: "Panel" }],
};
const pieceOf = (id: string) => draftPattern(spec).pieces.find((piece) => piece.id === id)!;

describe("the cut label printed on a piece", () => {
  it("a drawn piece cut once is not rib", () => {
    const drawn = pieceOf("free-1");
    expect(drawn.cut).toBe("single");
    expect(cutLabelOf(drawn, en.cut)).toBe("CUT 1");
    expect(cutLabelOf(drawn, mn.cut)).toBe("1 ШИРХЭГ");
  });

  it("the tee's neckband is cut once from rib", () => {
    const neckband = pieceOf("neckband");
    expect(cutLabelOf(neckband, en.cut)).toBe("CUT 1 · RIB");
    expect(cutLabelOf(neckband, mn.cut)).toBe("1 ШИРХЭГ · РЕЗИН");
  });

  it("the body pieces keep their fold and pair labels", () => {
    expect(cutLabelOf(pieceOf("front"), en.cut)).toBe(en.cut[pieceOf("front").cut]);
    expect(cutLabelOf(pieceOf("sleeve"), en.cut)).toBe("CUT 2 (MIRRORED)");
  });
});
