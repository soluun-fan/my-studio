import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SEWING_SECONDS } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { solveTacks } from "@/lib/drape/solveTacks";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { DrapeRequest, DrapeState } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };
const stateOf = (positions: number[], tacks: DrapeState["tacks"], elapsed = 1) =>
  ({ positions: Float64Array.from(positions), inverseMass: Float64Array.of(1, 1), tacks, elapsed }) as unknown as DrapeState;
const chain = (b: number, target: number[], isAvatar: number, strength = 1) => ({
  a: Uint32Array.of(0), b: Int32Array.of(b), target: Float64Array.from(target), isAvatar: Uint8Array.of(isAvatar), isSet: Uint8Array.of(1 - isAvatar), strength: Float32Array.of(strength),
});

describe("Tacks and kept pins (plan D8)", () => {
  it("draws two tacked cloth points together, shared by inverse mass", () => {
    const state = stateOf([0, 0, 0, 1, 0, 0], chain(1, [0, 0, 0], 0));
    solveTacks(state);
    expect(state.positions[0]).toBeCloseTo(0.5, 9);
    expect(state.positions[3]).toBeCloseTo(0.5, 9);
  });

  it("draws a pinned point to its place, by strength", () => {
    const state = stateOf([0, 0, 0, 1, 0, 0], chain(-1, [0, 2, 0], 0, 0.5));
    solveTacks(state);
    expect(state.positions[1]).toBeCloseTo(1, 9);
  });

  it("holds a point tacked to the avatar where it lies once sewn, not before", () => {
    const tacks = chain(-1, [0, 0, 0], 1);
    const early = stateOf([0.3, 0.2, 0.1, 1, 0, 0], tacks, DRAPE_SEWING_SECONDS / 2);
    solveTacks(early);
    expect(tacks.isSet[0]).toBe(0);
    const sewn = stateOf([0.3, 0.2, 0.1, 1, 0, 0], tacks, DRAPE_SEWING_SECONDS);
    solveTacks(sewn);
    expect(Array.from(tacks.target)).toEqual([0.3, 0.2, 0.1]);
    sewn.positions[1] = 0.5;
    solveTacks(sewn);
    expect(sewn.positions[1]).toBeCloseTo(0.2, 9);
  });

  it("is checked in the drape request", () => {
    const tack = { at: { x: 10, y: 20 }, to: { avatar: true }, strength: 1 };
    expect(pieceContactsSchema.safeParse({ front: { tacks: [tack] } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ front: { tacks: [{ ...tack, to: { world: [0, 9, 0] } }] } }).success).toBe(false);
  });

  it("a sleeve end tacked up to the chest is held there, each sleeve to its own side; a pin holds a point in place", () => {
    const { positions, design, cut } = settleGarment({ ...request, pieceContacts: {
      sleeve: { tacks: [{ at: { x: 0, y: 20 }, to: { piece: "front", at: { x: 22, y: 26 } }, strength: 1 }] },
      back: { tacks: [{ at: { x: 0, y: 60 }, to: { world: [0, 1.0, -0.3] }, strength: 1 }] },
    } });
    expect(positions.every(Number.isFinite)).toBe(true);
    const nearestTo = (key: string, at: { x: number; y: number }) => {
      const k = design.pieces.findIndex((piece) => piece.key === key), { points, particleOf } = cut.panels[k];
      let best = 0;
      points.forEach((point, i) => { if (Math.hypot(point.x - at.x / 100, point.y - at.y / 100) < Math.hypot(points[best].x - at.x / 100, points[best].y - at.y / 100)) best = i; });
      return particleOf[best];
    };
    const at = (v: number) => [0, 1, 2].map((axis) => positions[v * 3 + axis]);
    const gap = (u: number, v: number) => Math.hypot(...at(u).map((value, axis) => value - at(v)[axis]));
    const left = nearestTo("sleeveLeft", { x: 0, y: 20 }), right = nearestTo("sleeveRight", { x: 0, y: 20 });
    expect(gap(left, nearestTo("front", { x: 22, y: 26 }))).toBeLessThan(0.02);
    expect(gap(right, nearestTo("front", { x: -22, y: 26 }))).toBeLessThan(0.02);
    expect(at(left)[0] * at(right)[0]).toBeLessThan(0);
    const pinned = at(nearestTo("back", { x: 0, y: 60 }));
    expect(Math.hypot(pinned[0], pinned[1] - 1.0, pinned[2] + 0.3)).toBeLessThan(0.02);
  }, 600_000);
});
