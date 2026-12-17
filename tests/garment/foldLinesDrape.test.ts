import { describe, expect, it } from "vitest";
import { stepDrape } from "@/lib/drape/stepDrape";
import { clothOf } from "@/lib/garment/clothOf";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { GarmentFold } from "@/types/construction";
import { constructionPiece } from "./constructionPiece";
import { constructionState } from "./constructionState";

const AIR = { field: null, limbs: [], holdsSleeves: false };
/** A 20 × 20 cm coupon with a fold line down its middle, 1 mm clear of the top and bottom edges. */
const folded = (fold: Partial<GarmentFold>): GarmentPiece => ({
  ...constructionPiece("coupon", 0.2, 0.2),
  folds: [{ name: "line-1:0", points: [{ x: 0.1, y: 0.001 }, { x: 0.1, y: 0.199 }], angle: Math.PI / 2, strength: 10, ...fold }],
});
const design = (piece: GarmentPiece): GarmentDesign => ({ pieces: [piece], seams: [], underarmY: 1.4 });
/** Degrees between the coupon's two halves seen from the fold, in a band of rows `from`–`to` (pattern y, m). */
const openingAt = (cut: ReturnType<typeof constructionState>["cut"], positions: Float64Array, from: number, to: number) => {
  const { points } = cut.panels[0];
  const mean = (pick: (x: number) => boolean) => {
    const ids = points.flatMap((point, v) => (point.y >= from && point.y <= to && pick(point.x) ? [v] : []));
    return [0, 1, 2].map((axis) => ids.reduce((sum, v) => sum + positions[v * 3 + axis], 0) / ids.length);
  };
  const [hinge, left, right] = [mean((x) => Math.abs(x - 0.1) < 1e-6), mean((x) => x < 0.05), mean((x) => x > 0.15)];
  const [u, w] = [left, right].map((side) => side.map((value, axis) => value - hinge[axis]));
  return (Math.acos(u.reduce((sum, value, axis) => sum + value * w[axis], 0) / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI;
};
const settle = (piece: GarmentPiece) => {
  const { cut, state } = constructionState(design(piece));
  for (let i = 0; i < 1440; i++) stepDrape(state, AIR, 1 / 720);
  return { cut, state };
};

describe("a fold line's crease in the solver (D4)", () => {
  it("gives the hinges along it the fold's angle and its strength times the cloth's bending", () => {
    const { cut } = constructionState(design(folded({})));
    const mesh = clothOf(design(folded({})), cut, new Float64Array(cut.looseCount * 3), true);
    expect(mesh.folds!.length).toBeGreaterThan(10);
    expect(mesh.folds!.every((fold) => fold.angle === Math.PI / 2 && fold.strength === 10 && fold.rigidity === undefined)).toBe(true);
  });

  it("fades a variable fold's angle evenly from the angled end to flat at the other", () => {
    const piece = folded({ taper: "start" });
    const { cut } = constructionState(design(piece));
    const angles = clothOf(design(piece), cut, new Float64Array(cut.looseCount * 3), true).folds!.map((fold) => fold.angle);
    expect(angles[0]).toBeGreaterThan(Math.PI / 2 * 0.9);
    expect(angles.at(-1)!).toBeLessThan(Math.PI / 2 * 0.1);
    expect(angles.every((angle, k) => k === 0 || angle < angles[k - 1])).toBe(true);
  });

  it("folds the coupon to about a right angle at 90°, where a plain one stays flat", () => {
    const plain = settle({ ...folded({}), folds: [] }), bent = settle(folded({}));
    expect(openingAt(plain.cut, plain.state.positions, 0, 0.2)).toBeGreaterThan(165);
    expect(Math.abs(openingAt(bent.cut, bent.state.positions, 0, 0.2) - 90)).toBeLessThan(20);
  }, 60000);

  // Measured: about 122° at the angled end, 146° at the other; the cloth between couples them.
  it("bends a variable fold more at its angled end than at the other", () => {
    const { cut, state } = settle(folded({ taper: "end" }));
    expect(openingAt(cut, state.positions, 0.15, 0.2)).toBeLessThan(openingAt(cut, state.positions, 0, 0.05) - 20);
  }, 60000);

  it("tapers a variable seam fold along the seam, from flat at its start to the full angle at its end", () => {
    const upper = constructionPiece("upper", 0.2, 0.1), lower = constructionPiece("lower", 0.2, 0.1);
    const pair: GarmentDesign = { pieces: [upper, lower], seams: [{ a: ["upper", "bottom"], b: ["lower", "top"], fold: { angle: 1, strength: 5, taper: "end" } }], underarmY: 1.4 };
    const { cut } = constructionState(pair);
    const folds = clothOf(pair, cut, new Float64Array(cut.looseCount * 3), true).folds!;
    expect(folds.length).toBeGreaterThan(5);
    expect(folds[0].angle).toBeLessThan(0.1);
    expect(folds.at(-1)!.angle).toBeGreaterThan(0.9);
    expect(folds.every((fold, k) => fold.strength === 5 && (k === 0 || fold.angle > folds[k - 1].angle))).toBe(true);
  });
});
