import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { arrangePieces } from "@/lib/garment/arrangePieces";
import { arrangementSchema } from "@/lib/garment/arrangementSchema";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { withMovedPiece } from "@/lib/garment/withMovedPiece";
import { withoutPieceMoves } from "@/lib/garment/withoutPieceMoves";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Arrangement } from "@/types/arrangement";

const mannequin = buildMannequin(wearerOf(DEFAULT_SPEC, { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" }));
const pattern = draftPattern(DEFAULT_SPEC);
const designOf = (arrangement?: Arrangement) => designGarment({ ...DEFAULT_SPEC, arrangement }, pattern, mannequin);
/** The front's starting points: their middle, and the spread of x against y (how upright the piece lies). */
function frontOf(arrangement?: Arrangement) {
  const design = designOf(arrangement), cut = cutGarment(design, 0.02), positions = arrangePieces(design, cut, mannequin);
  const k = design.pieces.findIndex(({ key }) => key === "front"), points = cut.panels[k].points.length;
  const at = (p: number, axis: number) => positions[(cut.first[k] + p) * 3 + axis];
  const middle = [0, 1, 2].map((axis) => Array.from({ length: points }, (_, p) => at(p, axis)).reduce((sum, v) => sum + v, 0) / points);
  const radius = Math.hypot(middle[0], middle[2]);
  return { middle, radius, first: [at(0, 0), at(0, 1), at(0, 2)] };
}

describe("pieces moved by hand in 3D (D9)", () => {
  it("no moves, or moves of zero, leave the garment exactly as before", () => {
    expect(designOf({ front: {} })).toEqual(designOf());
    expect(designOf({ front: { around: 0, up: 0, out: 0, spin: 0 } })).toEqual(designOf());
    expect(frontOf({ front: {} })).toEqual(frontOf());
  });

  it("up raises the piece, around takes it round the body, out sets it further off it", () => {
    const still = frontOf();
    expect(frontOf({ front: { up: 0.05 } }).middle[1]).toBeCloseTo(still.middle[1] + 0.05, 3);
    const turned = frontOf({ front: { around: Math.PI / 2 } });
    expect(turned.middle[0]).toBeGreaterThan(still.middle[0] + 0.05);
    expect(frontOf({ front: { out: 0.05 } }).radius).toBeGreaterThan(still.radius + 0.03);
  });

  it("spin turns the piece in its own plane about its placed point", () => {
    const still = frontOf(), spun = frontOf({ front: { spin: 90 } });
    expect(spun.first).not.toEqual(still.first);
    expect(Math.abs(spun.middle[1] - still.middle[1])).toBeLessThan(0.2);
  });

  it("moves add up within their limits, keep a piece's point, and Reset puts it back on its point or its own place", () => {
    let placed = withMovedPiece({ sleeveLeft: "armLeft.front.upper" }, "sleeveLeft", { up: 0.02 });
    placed = withMovedPiece(placed, "sleeveLeft", { up: 0.02, out: 1 });
    expect(placed).toEqual({ sleeveLeft: { point: "armLeft.front.upper", up: 0.04, out: 0.3 } });
    expect(arrangementSchema.safeParse(placed).success).toBe(true);
    expect(withMovedPiece(placed, "sleeveLeft", { up: -0.04, out: -0.3 })).toEqual({ sleeveLeft: "armLeft.front.upper" });
    expect(withMovedPiece(undefined, "front", { spin: 15 })).toEqual({ front: { spin: 15 } });
    expect(withoutPieceMoves(placed, ["sleeveLeft"])).toEqual({ sleeveLeft: "armLeft.front.upper" });
    expect(withoutPieceMoves({ front: { spin: 15 } }, ["front"])).toBeUndefined();
    expect(arrangementSchema.safeParse({ front: { out: 2 } }).success).toBe(false);
    expect(arrangementSchema.safeParse({ front: { lift: 1 } }).success).toBe(false);
  });
});
