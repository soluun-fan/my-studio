import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { arrangePieces } from "@/lib/garment/arrangePieces";
import { ARRANGEMENT_POINTS } from "@/lib/garment/arrangementPoints";
import { arrangementSchema } from "@/lib/garment/arrangementSchema";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Arrangement } from "@/types/arrangement";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

/** A 20 × 30 cm rectangle drawn by hand, cut as a pair. */
const PATCH: FreePiece = {
  id: "free-1", start: { x: 0, y: 0 }, cut: "pair", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: 20, y: 0 } }, { kind: "line", to: { x: 20, y: 30 } }, { kind: "line", to: { x: 0, y: 30 } }, { kind: "line", to: { x: 0, y: 0 } }],
};
const SPEC: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [PATCH] };
const mannequin = buildMannequin(wearerOf(SPEC, { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" }));
const pattern = draftPattern(SPEC);
const designOf = (arrangement?: Arrangement) => designGarment({ ...SPEC, arrangement }, pattern, mannequin);

/** Where the middle of a piece's points starts (x, y, z in m). */
function middleOf(arrangement: Arrangement, key: string) {
  const design = designOf(arrangement), cut = cutGarment(design, 0.02), positions = arrangePieces(design, cut, mannequin);
  const k = design.pieces.findIndex((piece) => piece.key === key), count = cut.panels[k].points.length;
  const sum = [0, 0, 0];
  for (let p = 0; p < count; p++) for (let axis = 0; axis < 3; axis++) sum[axis] += positions[(cut.first[k] + p) * 3 + axis] / count;
  return { x: sum[0], y: sum[1], z: sum[2] };
}

describe("arrangement points (C6)", () => {
  it("lists every point once: four sides of the trunk at three heights, the neck, three sides of each arm at two heights", () => {
    expect(ARRANGEMENT_POINTS).toHaveLength(12 + 2 + 12);
    expect(new Set(ARRANGEMENT_POINTS).size).toBe(ARRANGEMENT_POINTS.length);
  });

  it("the schema takes piece keys on known points and refuses anything else", () => {
    expect(arrangementSchema.safeParse({ front: "trunk.front.chest", "free-1-pair": "armRight.back.lower" }).success).toBe(true);
    expect(arrangementSchema.safeParse({ front: "leg.left.knee" }).success).toBe(false);
    expect(arrangementSchema.safeParse({ "bad key": "neck.front" }).success).toBe(false);
  });

  it("without an arrangement the design is exactly as before; an empty one changes nothing", () => {
    expect(designOf({})).toEqual(designGarment(SPEC, pattern, mannequin));
    expect(designOf(undefined)).toEqual(designGarment(SPEC, pattern, mannequin));
  });

  it("a placed piece keeps its facing, grain and layer and takes the point's part, turn and height, its middle on the point", () => {
    const piece = designOf({ "free-1": "trunk.back.waist" }).pieces.find(({ key }) => key === "free-1")!;
    const before = designOf().pieces.find(({ key }) => key === "free-1")!;
    expect(piece.placement).toMatchObject({ round: "trunk", turn: Math.PI, y: mannequin.landmarks.waistY, across: before.placement.across, layer: before.placement.layer });
    const xs = piece.edges.flatMap(({ points }) => points.map(({ x }) => x));
    expect(piece.placement.at.x).toBeCloseTo((Math.min(...xs) + Math.max(...xs)) / 2, 9);
    // Only the placed piece moves.
    expect(designOf({ "free-1": "trunk.back.waist" }).pieces.filter(({ key }) => key !== "free-1")).toEqual(designOf().pieces.filter(({ key }) => key !== "free-1"));
  });

  it("a piece on the back at the waist starts behind the body at waist height; on the left side, at the body's left", () => {
    const front = middleOf({}, "front"), back = middleOf({ "free-1": "trunk.back.waist" }, "free-1");
    expect(back.z).toBeLessThan(front.z - 0.1);
    expect(back.y).toBeCloseTo(mannequin.landmarks.waistY, 2);
    expect(Math.abs(back.x)).toBeLessThan(0.02);
    const left = middleOf({ "free-1": "trunk.left.hip" }, "free-1");
    expect(left.x).toBeGreaterThan(0.1);
    expect(left.y).toBeCloseTo(mannequin.landmarks.hipY, 2);
  });

  it("a piece on an arm starts round that arm, at the neck round the neck", () => {
    const arm = mannequin.arms.find(({ side }) => side === -1)!;
    const onArm = middleOf({ "free-1-pair": "armRight.outside.upper" }, "free-1-pair");
    expect(onArm.x).toBeLessThan(arm.joint.x);
    expect(onArm.y).toBeLessThan(arm.joint.y);
    const neck = middleOf({ "free-1": "neck.front" }, "free-1");
    expect(neck.y).toBeGreaterThan(mannequin.landmarks.bustY + 0.1);
  });
});
