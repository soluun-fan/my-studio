import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { degreesOfFoldAngle } from "@/lib/sewing/degreesOfFoldAngle";
import { foldAngleOfDegrees } from "@/lib/sewing/foldAngleOfDegrees";
import { taperedFoldAngle } from "@/lib/drape/taperedFoldAngle";
import type { FreePiece } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec } from "@/types/pattern";

const RECTANGLE: FreePiece = {
  id: "free-1", start: { x: 0, y: 0 }, cut: "single", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: 30, y: 0 } }, { kind: "line", to: { x: 30, y: 40 } }, { kind: "line", to: { x: 0, y: 40 } }, { kind: "line", to: { x: 0, y: 0 } }],
};
const FOLD = { angle: Math.PI / 2, strength: 10 };
const lineOn = (piece: InternalLine["piece"], from: { x: number; y: number }, to: { x: number; y: number }, extra: Partial<InternalLine> = {}): InternalLine => ({
  id: "line-1", piece, start: from, path: [{ kind: "line", to }], isClosed: false, use: "fold", fold: FOLD, ...extra,
});
const mannequin = buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } });
const design = (spec: GarmentSpec) => designGarment(spec, draftPattern(spec), mannequin);
const withRectangle = (lines: InternalLine[], free: FreePiece = RECTANGLE): GarmentSpec => ({ ...DEFAULT_SPEC, freePieces: [free], internalLines: lines });

describe("CLO's fold angle and Variable mode (D4)", () => {
  it("maps 0–360° with 180° flat onto radians from flat, towards 0° folding to the face, and back", () => {
    expect(foldAngleOfDegrees(180)).toBe(0);
    expect(foldAngleOfDegrees(90)).toBeCloseTo(Math.PI / 2, 12);
    expect(foldAngleOfDegrees(270)).toBeCloseTo(-Math.PI / 2, 12);
    expect(foldAngleOfDegrees(-30)).toBeCloseTo(Math.PI, 12);
    expect(foldAngleOfDegrees(400)).toBeCloseTo(-Math.PI, 12);
    for (const degrees of [0, 45, 120, 180, 300, 360]) expect(degreesOfFoldAngle(foldAngleOfDegrees(degrees))).toBe(degrees);
  });

  it("keeps a uniform angle all along, and fades a variable one to flat at the end away from the angled one", () => {
    expect([0, 0.5, 1].map((share) => taperedFoldAngle(1, share))).toEqual([1, 1, 1]);
    expect([0, 0.5, 1].map((share) => taperedFoldAngle(1, share, "start"))).toEqual([1, 0.5, 0]);
    expect([0, 0.5, 1].map((share) => taperedFoldAngle(1, share, "end"))).toEqual([0, 0.5, 1]);
    expect(taperedFoldAngle(1, 2, "end")).toBe(1);
  });
});

describe("internal lines used as folds become creases of the cut pieces", () => {
  const plain = design({ ...DEFAULT_SPEC, freePieces: [RECTANGLE] });

  it("leave a design without fold lines exactly as it was: guide and cut lines add nothing", () => {
    const guides = design(withRectangle([lineOn("free-1", { x: 15, y: 5 }, { x: 15, y: 35 }, { use: "guide" }), lineOn("free-1", { x: 5, y: 20 }, { x: 25, y: 20 }, { id: "line-2", use: "cut" })]));
    expect(guides).toEqual(plain);
    expect(plain.pieces.every((piece) => !piece.folds?.some(({ name }) => name.startsWith("line-")))).toBe(true);
  });

  it("put a fold line on its drawn piece in metres, with its angle, strength and taper", () => {
    const folded = design(withRectangle([lineOn("free-1", { x: 15, y: 5 }, { x: 15, y: 35 }, { fold: { ...FOLD, taper: "end" } })]));
    const piece = folded.pieces.find(({ key }) => key === "free-1")!;
    expect(piece.folds).toEqual([{ name: "line-1:0", points: expect.any(Array), angle: FOLD.angle, strength: FOLD.strength, taper: "end" }]);
    const { points } = piece.folds![0];
    expect([points[0], points.at(-1)]).toEqual([{ x: 0.15, y: 0.05 }, { x: 0.15, y: 0.35 }]);
    expect(points.every(({ x }) => x === 0.15)).toBe(true);
    expect(folded.pieces.filter(({ key }) => key !== "free-1")).toEqual(plain.pieces.filter(({ key }) => key !== "free-1"));
  });

  it("keep only the part inside the piece, and drop a line that lies outside it", () => {
    const folded = design(withRectangle([lineOn("free-1", { x: 15, y: -10 }, { x: 15, y: 50 }), lineOn("free-1", { x: 50, y: 5 }, { x: 60, y: 35 }, { id: "line-2" })]));
    const [fold] = folded.pieces.find(({ key }) => key === "free-1")!.folds!;
    expect(folded.pieces.find(({ key }) => key === "free-1")!.folds).toHaveLength(1);
    expect(fold.points.every(({ y }) => y > 0 && y < 0.4)).toBe(true);
    expect(fold.points[0].y).toBeLessThan(0.007);
    expect(fold.points.at(-1)!.y).toBeGreaterThan(0.393);
  });

  it("mirror the line onto the second piece of a pair, and turn it with the piece's grain", () => {
    const pair = design(withRectangle([lineOn("free-1", { x: 10, y: 5 }, { x: 10, y: 35 })], { ...RECTANGLE, cut: "pair" }));
    const [first, second] = ["free-1", "free-1-pair"].map((key) => pair.pieces.find((piece) => piece.key === key)!.folds![0].points);
    expect(second).toEqual(first.map(({ x, y }) => ({ x: -x, y })));
    const turned = design(withRectangle([lineOn("free-1", { x: 10, y: 5 }, { x: 10, y: 35 })], { ...RECTANGLE, grainAngle: 90 }));
    const { points } = turned.pieces.find(({ key }) => key === "free-1")!.folds![0];
    const from = points[0], to = points.at(-1)!;
    expect(to.y - from.y).toBeCloseTo(0, 9);
    expect(Math.abs(to.x - from.x)).toBeCloseTo(0.3, 9);
  });

  it("open a line on a piece cut on the fold onto both halves", () => {
    const front = draftPattern(DEFAULT_SPEC).pieces.find(({ id }) => id === "front")!;
    const xs = flattenOutline(front.start, front.outline).points.map(({ x }) => x), ys = flattenOutline(front.start, front.outline).points.map(({ y }) => y);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2, top = Math.min(...ys), bottom = Math.max(...ys);
    const folded = design({ ...DEFAULT_SPEC, internalLines: [lineOn("front", { x, y: top + (bottom - top) * 0.4 }, { x, y: top + (bottom - top) * 0.9 })] });
    const folds = folded.pieces.find(({ key }) => key === "front")!.folds!.filter(({ name }) => name.startsWith("line-1"));
    expect(front.cut).toBe("fold");
    expect(folds.map(({ name }) => name)).toEqual(["line-1:0", "line-1:1"]);
    expect(folds[1].points).toEqual(folds[0].points.map((point) => ({ x: -point.x, y: point.y })));
  });
});
