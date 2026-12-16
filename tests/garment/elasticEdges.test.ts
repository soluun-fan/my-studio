import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { solveElasticEdges } from "@/lib/drape/solveElasticEdges";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { DrapeRequest } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };

describe("Elastic on an edge (plan D5, CLO's Elastic)", () => {
  it("draws two points in to their rest length, by strength and inverse mass, and never pushes them apart", () => {
    const chain = { a: Uint32Array.of(0), b: Uint32Array.of(1), rest: Float64Array.of(0.5), strength: Float32Array.of(1) };
    const p = Float64Array.of(0, 0, 0, 1, 0, 0);
    solveElasticEdges(p, Float64Array.of(1, 3), chain);
    // 0.5 m too long: the light point (inverse mass 3) takes three quarters of it.
    expect(p[0]).toBeCloseTo(0.125, 9);
    expect(p[3]).toBeCloseTo(0.625, 9);
    const short = Float64Array.of(0, 0, 0, 0.2, 0, 0);
    solveElasticEdges(short, Float64Array.of(1, 1), chain);
    expect(short[3]).toBe(0.2);
  });

  it("is checked in the drape request", () => {
    expect(pieceContactsSchema.safeParse({ front: { elastic: [{ edge: "hem", ratio: 0.7, strength: 0.5 }] } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ front: { elastic: [{ edge: "hem", ratio: 0.2, strength: 0.5 }] } }).success).toBe(false);
  });

  it("an elastic hem gathers in until it grips the body (measured 54.9 → 48.6 cm along the front hem)", () => {
    const hemLength = (contacts?: DrapeRequest["pieceContacts"]) => {
      const { positions, design, cut } = settleGarment({ ...request, pieceContacts: contacts });
      expect(positions.every(Number.isFinite)).toBe(true);
      const k = design.pieces.findIndex(({ key }) => key === "front");
      const hem = cut.edges[k].hem.map((local) => cut.panels[k].particleOf[local]);
      let length = 0;
      for (let i = 1; i < hem.length; i++) length += Math.hypot(...[0, 1, 2].map((a) => positions[hem[i] * 3 + a] - positions[hem[i - 1] * 3 + a]));
      return length;
    };
    const elastic = [{ edge: "hem", ratio: 0.7, strength: 0.5 }];
    const plain = hemLength(), gathered = hemLength({ front: { elastic }, back: { elastic } });
    expect(plain - gathered).toBeGreaterThan(0.04);
    // The body stops it short of 70 %: elastic tightens onto what it goes round.
    expect(gathered).toBeGreaterThan(plain * 0.7);
  }, 600_000);
});
