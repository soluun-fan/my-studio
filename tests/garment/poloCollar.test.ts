import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Photo plan E1, collars and closures: a polo (D-49), a rib collar folded over a two-strip button placket.
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const POLO: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "polo" } };

describe("a polo", () => {
  it("drafts the opening in the front, two placket strips and a collar as long as the neckline, in place of the neckband", () => {
    expect(specSchema.safeParse(POLO).success).toBe(true);
    const pattern = draftPattern(POLO);
    expect(pattern.pieces.map(({ id }) => id)).toEqual(["front", "back", "sleeve", "collar", "placket"]);
    const front = pattern.pieces[0];
    expect(front.outline.slice(0, 3).map(({ edge }) => edge)).toEqual(["placketBase", "placket", "neck"]);
    expect(front.start).toEqual({ x: 0, y: draftPattern(DEFAULT_SPEC).pieces[0].start.y + 10 });
    expect(pattern.neckbandLength).toBeCloseTo(pattern.necklineLength, 6);
    // The tee without a collar is drafted as before.
    expect(draftPattern(DEFAULT_SPEC).pieces.map(({ id }) => id)).toEqual(["front", "back", "sleeve", "neckband"]);
  });

  describe("draped", () => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec: POLO, fabric: "jersey", mannequin: MANNEQUIN });
    const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
    const heights = (key: string) => Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1);
    const range = (values: number[]) => [Math.min(...values), Math.max(...values)];

    it("turns the collar down over its stand and lays the placket in the opening, nothing through anything", () => {
      expect(Array.from(p).every(Number.isFinite)).toBe(true);
      const said = JSON.stringify({ stand: range(heights("collarStand")), fall: range(heights("collarFall")), over: range(heights("placketOver")), under: range(heights("placketUnder")), front: range(heights("front")) });
      const [stand, fall] = [range(heights("collarStand")), range(heights("collarFall"))];
      // The fall hangs from the stand's top (the fold) at least as low as the stand reaches: it covers it.
      expect(Math.abs(fall[1] - stand[1]), said).toBeLessThan(0.005);
      expect(fall[0], said).toBeLessThan(stand[0] + 0.005);
      // Each placket strip runs the opening's 10 cm down from the neck, below the collar's foot.
      for (const strip of ["placketOver", "placketUnder"]) {
        const [low, high] = range(heights(strip));
        expect(high - low, said).toBeGreaterThan(0.08);
        expect(high, said).toBeLessThan(stand[1]);
      }
      expect(garmentCrossings(p, mesh.triangles), said).toBe(0);
    });
  });
}, 600000);

describe("a mandarin collar (D-50)", () => {
  const MANDARIN: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "mandarin" } };
  const { design, cut, mesh, positions: p } = settleGarment({ spec: MANDARIN, fabric: "jersey", mannequin: MANNEQUIN });
  const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
  const heights = (key: string) => Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1);

  it("stands round the neck over the placket with no fall, nothing through anything", () => {
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
    expect(parts.has("collarFall")).toBe(false);
    const stand = heights("collarStand");
    const said = JSON.stringify({ stand: [Math.min(...stand), Math.max(...stand)], front: Math.max(...heights("front")) });
    // It stands up: its top well above the highest point of the bodice's neckline.
    expect(Math.max(...stand) - Math.max(...heights("front")), said).toBeGreaterThan(0.015);
    expect(garmentCrossings(p, mesh.triangles), said).toBe(0);
  });
}, 600000);

describe("a henley (D-52)", () => {
  const HENLEY: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "henley" } };

  it("drafts the rib neckband the whole neckline long, with the placket", () => {
    const pattern = draftPattern(HENLEY);
    expect(pattern.pieces.map(({ id }) => id)).toEqual(["front", "back", "sleeve", "neckband", "placket"]);
    expect(pattern.neckbandLength).toBeCloseTo(pattern.necklineLength, 6);
  });

  it("drapes its rib band round the neck over the placket, nothing through anything", () => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec: HENLEY, fabric: "jersey", mannequin: MANNEQUIN });
    const band = design.pieces.find(({ key }) => key === "collarStand");
    expect(band?.pieceId).toBe("neckband");
    const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
    expect(parts.has("collarFall")).toBe(false);
    const top = (key: string) => Math.max(...Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1));
    // 2.5 cm finished: it stands above the bodice's neckline.
    expect(top("collarStand") - top("front"), JSON.stringify({ band: top("collarStand"), front: top("front") })).toBeGreaterThan(0.01);
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(p, mesh.triangles)).toBe(0);
  });
}, 600000);
