import { describe, expect, it } from "vitest";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { selfCollide } from "@/lib/drape/selfCollide";
import { pieceContactSlots } from "@/lib/garment/pieceContactSlots";
import type { DrapeMesh } from "@/types/drape";
import type { ClothLayers } from "@/types/layers";

const N = 5, SIZE = 0.1;

/**
 * Two square sheets of N × N points, both facing +z (+z is "outside the body"): an inner one, 10 cm, at z = 0, and an outer patch,
 * 4 cm, over its middle at height `outerZ`. Points 0 … N²−1 are the inner sheet's.
 */
function twoSheets(outerZ: number, contactLayers?: (count: number) => ClothLayers): DrapeMesh {
  const positions: number[] = [], triangles: number[] = [], corners: number[] = [];
  const sheet = (size: number, centre: number, z: number) => {
    const first = positions.length / 3;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) positions.push(centre - size / 2 + (size * i) / (N - 1), centre - size / 2 + (size * j) / (N - 1), z);
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
      const at = (x: number, y: number) => first + y * N + x;
      for (const tri of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) {
        triangles.push(...tri);
        for (const p of tri) corners.push(positions[p * 3], positions[p * 3 + 1]);
      }
    }
  };
  sheet(SIZE, SIZE / 2, 0);
  sheet(0.04, SIZE / 2, outerZ);
  const count = positions.length / 3, none = () => new Uint8Array(count);
  return {
    positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles), corners: Float64Array.from(corners),
    layers: new Float64Array(count).fill(1), isBodice: none(), isRib: none(), isSeam: none(),
    ...(contactLayers ? { contactLayers: contactLayers(count) } : {}),
  };
}

const outerOn = (layer: number, thickness = 0) => (count: number): ClothLayers => ({
  layer: Int8Array.from({ length: count }, (_, v) => (v >= N * N ? layer : 0)),
  extra: Float64Array.from({ length: count }, (_, v) => (v >= N * N ? thickness : 0)),
});

/** Runs cloth-on-cloth contact a few times and gives the outer patch's and the inner sheet's height. */
function collide(mesh: DrapeMesh, isInnerHeld = false) {
  const state = createDrapeState(mesh, FABRIC_PRESETS.jersey);
  if (isInnerHeld) state.inverseMass.fill(0, 0, N * N);
  for (let k = 0; k < 4; k++) selfCollide(state);
  const z = (v: number) => state.positions[v * 3 + 2];
  const middle = N * N + Math.floor((N * N) / 2), innerMiddle = Math.floor((N * N) / 2);
  return { outer: z(middle), inner: z(innerMiddle), distance: state.contact.distance };
}

describe("layers (plan D3)", () => {
  it("puts an outer-layer piece that has slipped 5 mm under the lower one back outside it; the lower one stays", () => {
    const { outer, inner, distance } = collide(twoSheets(-0.005, outerOn(1)));
    expect(outer - inner).toBeGreaterThan(distance * 0.9);
    expect(Math.abs(inner)).toBeLessThan(0.0005);
  });

  it("without layers, keeps each piece on the side it was on, as always", () => {
    const { outer, inner, distance } = collide(twoSheets(-0.005));
    expect(inner - outer).toBeGreaterThan(distance * 0.9);
  });

  it("holds a thicker piece that much farther off", () => {
    // The sheet underneath held still (as the body holds it): many points pushing one free triangle would overshoot.
    const plain = collide(twoSheets(0.002, outerOn(0, 0)), true);
    const thick = collide(twoSheets(0.002, outerOn(0, 0.003)), true);
    expect(plain.outer - plain.inner).toBeCloseTo(plain.distance, 6);
    expect(thick.outer - thick.inner).toBeCloseTo(plain.distance + 0.003, 6);
  });

  it("gives particles their piece's layer and thickness, the higher and thicker on a shared seam point", () => {
    const design = { pieces: [{ pieceId: "front" }, { pieceId: "sleeve" }, { pieceId: "free-1" }] } as Parameters<typeof pieceContactSlots>[0];
    const cut = { sewnCount: 6, panels: [{ particleOf: [0, 1, 2] }, { particleOf: [2, 3] }, { particleOf: [4, 5] }] } as unknown as Parameters<typeof pieceContactSlots>[1];
    const drafted = { pieces: design.pieces.slice(0, 2) } as typeof design;
    expect(pieceContactSlots(drafted, cut)).toBeUndefined();
    expect(pieceContactSlots(drafted, cut, { front: { layer: 0, thicknessMm: 0 } })).toBeUndefined();
    // A drawn piece with no layer of its own is one out from the drafted pieces; its own layer 0 puts it back.
    expect(Array.from(pieceContactSlots(design, cut)!.layer)).toEqual([0, 0, 0, 0, 1, 1]);
    expect(pieceContactSlots(design, cut, { "free-1": { layer: 0 } })).toBeUndefined();
    const slots = pieceContactSlots(design, cut, { sleeve: { layer: 1 }, "free-1": { layer: 2, thicknessMm: 9 }, front: { thicknessMm: 1 } })!;
    expect(Array.from(slots.layer)).toEqual([0, 0, 1, 1, 2, 2]);
    expect(Array.from(slots.extra).map((m) => Math.round(m * 1e4) / 10)).toEqual([1, 1, 1, 0, 5, 5]);
  });

  it("checks what a drape request may ask: layers 0 … 9, thickness 0 … 5 mm, drafted or hand-drawn pieces", () => {
    expect(pieceContactsSchema.safeParse({ sleeve: { layer: 1 }, "free-3": { thicknessMm: 2 } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ sleeve: { layer: 10 } }).success).toBe(false);
    expect(pieceContactsSchema.safeParse({ sleeve: { thicknessMm: 6 } }).success).toBe(false);
    expect(pieceContactsSchema.safeParse({ elbow: { layer: 1 } }).success).toBe(false);
  });
});

describe("layers on a real tee", () => {
  const BODY = { kind: "body", gender: "male", display: "full", pose: "relaxed" } as const;

  it("leave the drape exactly as it was when no piece has any", async () => {
    const { settleGarment } = await import("@/lib/garment/settleGarment");
    const { DEFAULT_SPEC } = await import("@/lib/constants");
    const before = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY }).positions;
    const after = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY, pieceContacts: { front: { layer: 0, thicknessMm: 0 } } }).positions;
    expect(Array.from(after)).toEqual(Array.from(before));
  }, 240000);

  it("settle with layered, thicker sleeves: finite, and different from the plain tee", async () => {
    const { settleGarment } = await import("@/lib/garment/settleGarment");
    const { DEFAULT_SPEC } = await import("@/lib/constants");
    const plain = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY }).positions;
    const { positions, state } = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY, pieceContacts: { sleeve: { layer: 1, thicknessMm: 2 } } });
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(state.contact.layers).toBeDefined();
    let moved = 0;
    for (let i = 0; i < plain.length; i++) moved = Math.max(moved, Math.abs(positions[i] - plain[i]));
    expect(moved).toBeGreaterThan(1e-4);
    // Nothing flew off: every point stays within 5 cm of where the plain tee has it.
    expect(moved).toBeLessThan(0.05);
  }, 240000);
});
