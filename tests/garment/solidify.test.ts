import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { solidPieceOf } from "@/lib/drape/solidPieceOf";
import { solveSolids } from "@/lib/drape/solveSolids";
import { turnOfMatrix } from "@/lib/drape/turnOfMatrix";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { DrapeRequest } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };

/** A turn by `angle` about the unit axis, as a column-major matrix. */
const turn = ([x, y, z]: number[], angle: number) => {
  const c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
  return Float64Array.of(t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c);
};
/** Largest change in the distance between any two of the points (every `step`-th), from `before` to `after`. */
const worstStretch = (points: ArrayLike<number>, before: Float64Array, after: Float64Array, step = 1) => {
  const list = Array.from(points).filter((_, k) => k % step === 0);
  const gap = (p: Float64Array, a: number, b: number) => Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]);
  let worst = 0;
  list.forEach((a, i) => list.slice(i + 1).forEach((b) => { worst = Math.max(worst, Math.abs(gap(after, a, b) - gap(before, a, b))); }));
  return worst;
};

describe("Solidify (plan D2, CLO's)", () => {
  it("finds the turn in a turned and stretched shape, flat ones too", () => {
    const axis = [1, 2, 2].map((value) => value / 3);
    const matrix = turn(axis, 2.1);
    const stretched = matrix.map((value, k) => value * [1.3, 0.8, 0][Math.floor(k / 3)]); // flat: the third column is gone
    const rotation = Float64Array.of(0, 0, 0, 1);
    turnOfMatrix(matrix, rotation);
    expect(rotation[3]).toBeCloseTo(Math.cos(1.05), 6);
    expect(rotation[0] / Math.sin(1.05)).toBeCloseTo(axis[0], 6);
    const fromFlat = Float64Array.of(0, 0, 0, 1);
    turnOfMatrix(stretched, fromFlat);
    // A flat shape converges more slowly from a cold start (within 0.1°); in the solver each substep starts from the last turn.
    expect(Math.abs(fromFlat[3])).toBeCloseTo(Math.cos(1.05), 2);
  });

  it("puts shaken points back on their shape, moved and turned as one body", () => {
    const rest = Float64Array.from({ length: 60 }, (_, k) => Math.sin(k * 1.7) * 0.2);
    const solid = solidPieceOf(Array.from({ length: 20 }, (_, v) => v), rest, new Float64Array(20).fill(1));
    const matrix = turn([0, 1, 0], 0.7);
    const p = new Float64Array(60);
    for (let v = 0; v < 20; v++) for (let r = 0; r < 3; r++) {
      p[v * 3 + r] = 0.5 + [0, 1, 2].reduce((sum, c) => sum + matrix[c * 3 + r] * rest[v * 3 + c], 0) + Math.cos(v * 3 + r) * 0.01;
    }
    solveSolids(p, new Float64Array(20).fill(1), [solid]);
    expect(worstStretch(solid.particles, rest, p)).toBeLessThan(1e-9);
    expect(Math.abs(p[1] - rest[1])).toBeGreaterThan(0.3);
  });

  it("is checked in the drape request", () => {
    expect(pieceContactsSchema.safeParse({ sleeve: { state: "solid" } }).success).toBe(true);
  });

  it("a solid sleeve keeps its shape while the tee drapes; a plain one gives", () => {
    const { design, cut } = sewnGarmentOf(DEFAULT_SPEC, wearerOf(DEFAULT_SPEC, FORM));
    const sleeve = design.pieces.findIndex((piece) => piece.pieceId === "sleeve");
    const points = cut.panels[sleeve].particleOf;
    const solid = settleGarment({ ...request, pieceContacts: { sleeve: { state: "solid" } } });
    const plain = settleGarment(request);
    const moved = Math.max(...Array.from(points, (v) => Math.hypot(...[0, 1, 2].map((a) => solid.positions[v * 3 + a] - solid.mesh.positions[v * 3 + a]))));
    expect(solid.positions.every(Number.isFinite)).toBe(true);
    expect(moved).toBeGreaterThan(0.01);
    const solidStretch = worstStretch(points, new Float64Array(solid.mesh.positions), solid.positions, 7);
    const plainStretch = worstStretch(points, new Float64Array(plain.mesh.positions), plain.positions, 7);
    expect(solidStretch).toBeLessThan(0.005);
    expect(plainStretch).toBeGreaterThan(4 * solidStretch);
  }, 600_000);
});
