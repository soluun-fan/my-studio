import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { withPieceParticles } from "@/app/(main)/studio/_features/withPieceParticles";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { cutLiveGarment } from "@/lib/garment/cutLiveGarment";
import { drapeOn } from "@/lib/garment/drapeOn";
import { DRAPE_PIECE_FINENESS } from "@/lib/garment/drapePieceFineness";
import { pieceFinenessOf } from "@/lib/garment/pieceFinenessOf";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { dressingForm } from "@/lib/mannequin/dressingForm";
import type { GarmentSpec } from "@/types/pattern";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
/** Sleeves at 5 mm in the finished drape, the rest as always (7.5 mm). */
const FINE_SLEEVES: GarmentSpec = { ...DEFAULT_SPEC, pieceParticles: { sleeve: 5 } };
const pointsOf = (cut: ReturnType<typeof cutGarment>, design: { pieces: { key: string }[] }, key: string) => cut.panels[design.pieces.findIndex((piece) => piece.key === key)].points.length;

// Video first, step 6 (D1): particle distance per piece, CLO's: finer on the piece that needs it, the rest as it was.
describe("particle distance per piece (D1)", () => {
  it("none set: the engine's own fineness, so every garment is cut as before", () => {
    expect(pieceFinenessOf(DEFAULT_SPEC)).toBe(DRAPE_PIECE_FINENESS);
    expect(pieceFinenessOf(FINE_SLEEVES).sleeve).toBeCloseTo(5 / 7.5, 6);
  });

  it("the sleeves are cut finer, server and live cloth alike; the body keeps its points inside", () => {
    const plain = sewnGarmentOf(DEFAULT_SPEC, wearerOf(DEFAULT_SPEC, FORM)), fine = sewnGarmentOf(FINE_SLEEVES, wearerOf(FINE_SLEEVES, FORM));
    const sleeve = (sewn: typeof plain) => pointsOf(sewn.cut, sewn.design, "sleeveRight");
    expect(sleeve(fine)).toBeGreaterThan(1.8 * sleeve(plain));
    expect(pointsOf(fine.cut, fine.design, "back")).toBeLessThan(1.1 * pointsOf(plain.cut, plain.design, "back"));
    const wearer = wearerOf(DEFAULT_SPEC, FORM), mannequin = buildMannequin(wearer);
    const live = (spec: GarmentSpec) => cutLiveGarment({ spec }, dressingForm(wearer, mannequin, mannequin)).parts.find(({ key }) => key === "sleeveRight")!.count;
    expect(live(FINE_SLEEVES)).toBeGreaterThan(1.8 * live(DEFAULT_SPEC));
    expect(DRAPE_PARTICLE_DISTANCE).toBe(0.015);
  }, 120_000);

  it("is set per piece from the Property Editor, and put back with null", () => {
    const set = withPieceParticles(DEFAULT_SPEC, "sleeve", 5);
    expect(set.pieceParticles).toEqual({ sleeve: 5 });
    expect(withPieceParticles(set, "sleeve", null).pieceParticles).toBeUndefined();
  });

  it("is checked with the spec: 3 … 30 mm", () => {
    expect(specSchema.safeParse(FINE_SLEEVES).success).toBe(true);
    expect(specSchema.safeParse({ ...DEFAULT_SPEC, pieceParticles: { sleeve: 1 } }).success).toBe(false);
    expect(specSchema.safeParse({ ...DEFAULT_SPEC, pieceParticles: { sleeve: 50 } }).success).toBe(false);
  });

  it("drapes: finer sleeves hang finite, with more points than before", () => {
    const parts = (spec: GarmentSpec) => drapeOn({ spec, fabric: "jersey", mannequin: FORM }, wearerOf(spec, FORM)).parts;
    const fine = parts(FINE_SLEEVES), sleeve = fine.find(({ key }) => key === "sleeveRight")!;
    expect(fine.every(({ position }) => position.every(Number.isFinite))).toBe(true);
    expect(sleeve.position.length).toBeGreaterThan(1.8 * parts(DEFAULT_SPEC).find(({ key }) => key === "sleeveRight")!.position.length);
  }, 600_000);
});
