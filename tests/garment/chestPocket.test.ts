import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Photo plan E1 add-on: a chest patch pocket (D-55).
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const POCKETED: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, hasPocket: true } };
const range = (values: number[]) => [Math.min(...values), Math.max(...values)];

describe("a chest pocket", () => {
  it("is cut once, 10 × 11 cm, its place drawn on the front, and drafts nothing else differently", () => {
    const pattern = draftPattern(POCKETED), plain = draftPattern(DEFAULT_SPEC);
    const pocket = pattern.pieces.find(({ id }) => id === "pocket")!;
    expect(pocket.cut).toBe("single");
    expect([pocket.outline[0].to.x, pocket.outline[1].to.y]).toEqual([10, 11]);
    expect(pattern.pieces[0].guides!.length).toBe((plain.pieces[0].guides ?? []).length + 4);
    expect(pattern.pieces.slice(1, 3)).toEqual(plain.pieces.slice(1, 3));
  });

  describe("draped", () => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec: POCKETED, fabric: "jersey", mannequin: MANNEQUIN });
    const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
    const axis = (key: string, k: number) => Array.from(parts.get(key)!).filter((_, i) => i % 3 === k);

    it("lies on the wearer's left chest, about its own size, over the front, nothing through anything", () => {
      expect(Array.from(p).every(Number.isFinite)).toBe(true);
      const [xs, ys, zs] = [0, 1, 2].map((k) => range(axis("pocket", k)));
      const said = JSON.stringify({ xs, ys, zs, front: range(axis("front", 2)) });
      expect(xs[1] - xs[0], said).toBeGreaterThan(0.08);
      expect(ys[1] - ys[0], said).toBeGreaterThan(0.09);
      expect(Math.abs((xs[0] + xs[1]) / 2), said).toBeGreaterThan(0.04);
      expect(zs[1], said).toBeGreaterThan(0);
      expect(garmentCrossings(p, mesh.triangles), said).toBe(0);
    });
  });
}, 600000);
