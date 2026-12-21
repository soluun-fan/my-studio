import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { pieceSlots } from "@/lib/garment/pieceSlots";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { steamShare } from "@/lib/garment/steamShare";
import { wearerOf } from "@/lib/garment/wearerOf";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { DrapeRequest } from "@/types/drape";
import type { SteamSpot } from "@/types/layers";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };
const { design, cut } = sewnGarmentOf(DEFAULT_SPEC, wearerOf(DEFAULT_SPEC, FORM));
const frontAt = design.pieces.findIndex((piece) => piece.pieceId === "front");
const { points, particleOf } = cut.panels[frontAt];
const ys = points.map(({ y }) => y), xs = points.map(({ x }) => x);
/** A wide spot over the front's hem, shrinking it to 85 %. */
const hemSpot: SteamSpot = { at: { x: ((Math.min(...xs) + Math.max(...xs)) / 2) * 100, y: Math.max(...ys) * 100 }, radius: 30, percent: 85, hardness: 0.6 };

describe("Steam (plan D7, CLO's Steam brush)", () => {
  it("shrinks in full inside its hard part, fades to nothing at its edge, and multiplies where spots overlap", () => {
    const spot: SteamSpot = { at: { x: 0, y: 0 }, radius: 10, percent: 80, hardness: 0.5 };
    expect(steamShare([spot], { x: 3, y: 0 })).toBeCloseTo(0.8, 12);
    expect(steamShare([spot], { x: 7.5, y: 0 })).toBeCloseTo(0.9, 12);
    expect(steamShare([spot], { x: 10, y: 0 })).toBe(1);
    expect(steamShare([spot, { ...spot, percent: 110 }], { x: 0, y: 0 })).toBeCloseTo(0.88, 12);
  });

  it("is checked in the drape request", () => {
    expect(pieceContactsSchema.safeParse({ front: { steam: [hemSpot] } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ front: { steam: [{ ...hemSpot, percent: 60 }] } }).success).toBe(false);
    expect(pieceContactsSchema.safeParse({ front: { steam: [{ ...hemSpot, radius: 80 }] } }).success).toBe(false);
  });

  it("leaves the rest shape as cut, to the bit, where it is not steamed", () => {
    const plain = pieceSlots(design, cut, FABRIC_PRESETS.jersey).corners!;
    const elsewhere = pieceSlots(design, cut, FABRIC_PRESETS.jersey, undefined, { front: { steam: [{ ...hemSpot, at: { x: 900, y: 900 } }] } }).corners!;
    expect(Array.from(elsewhere)).toEqual(Array.from(plain));
    const steamed = pieceSlots(design, cut, FABRIC_PRESETS.jersey, undefined, { front: { steam: [hemSpot] } }).corners!;
    expect(Array.from(steamed)).not.toEqual(Array.from(plain));
  });

  it("draws the steamed hem in on the form (measured 54.9 → 48.0 cm at 85 % on jersey), and settles", () => {
    const plain = settleGarment(request), steamed = settleGarment({ ...request, pieceContacts: { front: { steam: [hemSpot] } } });
    expect(steamed.positions.every(Number.isFinite)).toBe(true);
    const hem = cut.edges[frontAt].hem.map((local) => particleOf[local]);
    const along = (p: Float64Array) => hem.slice(1).reduce((sum, v, i) => sum + Math.hypot(p[v * 3] - p[hem[i] * 3], p[v * 3 + 1] - p[hem[i] * 3 + 1], p[v * 3 + 2] - p[hem[i] * 3 + 2]), 0);
    // The spot fades towards its edge, so the hem as a whole takes a little less than 85 %.
    expect(along(steamed.positions) / along(plain.positions)).toBeLessThan(0.92);
    expect(along(steamed.positions) / along(plain.positions)).toBeGreaterThan(0.8);
  });
}, 600000);
