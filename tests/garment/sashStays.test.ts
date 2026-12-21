import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { withBelt } from "@/lib/trims/withBelt";
import type { DrapeRequest } from "@/types/drape";
import { garmentCrossings } from "./garmentCrossings";
import { settleDressedOver } from "./settleDressedOver";

// A soft sash (D-63): a ring of the garment's own jersey round the waist, dressed last over the garment. Cloth on cloth only ever
// pushed, so on a tee hanging straight it slid 18–21 cm to the hips; with friction against the cloth worn under it (`rubOnWorn`) it
// grips there. It still drops about 4 cm while its ring closes, before it rests on the garment, so it is held to 8 cm of the waist.
const cases: [string, typeof DEFAULT_SPEC, DrapeRequest["mannequin"], DrapeRequest["fabric"]][] = [
  ["a tee on the dress form", DEFAULT_SPEC, { kind: "form", gender: "female", display: "torso", pose: "relaxed" }, "jersey"],
  ["a dress on the whole body", applyGarmentKind(DEFAULT_SPEC, "dress"), { kind: "body", gender: "female", display: "full", pose: "relaxed" }, "poplin"],
];

describe.each(cases)("a soft sash over %s", (_, garment, mannequin, fabric) => {
  it("stays at the waist, outside the garment, nothing through anything", () => {
    const sash = withBelt(garment, "sash", { x: 200, y: 10 }, "Sash")!;
    const request: DrapeRequest = { spec: sash.spec, fabric, mannequin, pieceContacts: { [sash.piece]: sash.contact } };
    const { over, innerCount, positions, triangles, wearer } = settleDressedOver(request);
    expect(Array.from(over.positions).every(Number.isFinite)).toBe(true);
    const { waistY } = buildMannequin(wearer).landmarks;
    const ring = drapedParts(over.design, over.cut, over.positions).find(({ key }) => key === sash.piece)!.position;
    const heights = Array.from(ring).filter((__, k) => k % 3 === 1), middle = heights.reduce((sum, y) => sum + y, 0) / heights.length;
    expect(Math.abs(waistY - middle), `${((waistY - middle) * 100).toFixed(1)} cm below the waist`).toBeLessThan(0.08);
    expect(garmentCrossings(positions, triangles)).toBe(0);
    expect(innerCount).toBeGreaterThan(0);
  }, 900_000);
});
