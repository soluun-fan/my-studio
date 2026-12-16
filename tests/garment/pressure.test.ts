import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { pushByPressure } from "@/lib/drape/pushByPressure";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { DrapeRequest, DrapeState } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };

describe("Pressure (plan D7, CLO's)", () => {
  it("pushes a triangle's corners along its face by pressure × area / 3 over mass, per substep", () => {
    // A right triangle of 0.5 m² in the x–y plane, counter-clockwise: its face looks along +z.
    const positions = Float64Array.of(0, 0, 0, 1, 0, 0, 0, 1, 0);
    const state = { positions, inverseMass: Float64Array.of(2, 2, 2), grain: { triangles: Uint32Array.of(0, 1, 2) }, pressure: Float32Array.of(12) } as unknown as DrapeState;
    pushByPressure(state, 0.1);
    // 12 Pa × 0.5 m² / 3 = 2 N per corner; × 2 /kg × 0.01 s² = 0.04 m.
    for (let v = 0; v < 3; v++) expect(positions[v * 3 + 2]).toBeCloseTo(0.04, 9);
    expect(positions[3]).toBe(1);
  });

  it("is checked in the drape request, up to 50 Pa", () => {
    expect(pieceContactsSchema.safeParse({ front: { pressurePa: 20 } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ front: { pressurePa: 80 } }).success).toBe(false);
    expect(pieceContactsSchema.safeParse({ front: { pressurePa: -1 } }).success).toBe(false);
  });

  it("a front under 5 Pa puffs away from the form (measured 3.1 cm on jersey, 1.5 cm on denim), and settles", () => {
    const { design, cut } = sewnGarmentOf(DEFAULT_SPEC, wearerOf(DEFAULT_SPEC, FORM));
    const pointsOf = (id: string) => cut.panels[design.pieces.findIndex((piece) => piece.pieceId === id)].particleOf;
    const front = pointsOf("front");
    const plain = settleGarment(request);
    const puffed = settleGarment({ ...request, pieceContacts: { front: { pressurePa: 5 } } });
    expect(puffed.positions.every(Number.isFinite)).toBe(true);
    // How far the front stands from the form's vertical axis, on average.
    const reach = (p: Float64Array) => Array.from(front).reduce((sum, v) => sum + Math.hypot(p[v * 3], p[v * 3 + 2]), 0) / front.length;
    expect(reach(puffed.positions) - reach(plain.positions)).toBeGreaterThan(0.01);
    // It puffs, it does not fly off: the front stays within a few centimetres of where it lay.
    expect(reach(puffed.positions) - reach(plain.positions)).toBeLessThan(0.06);
  }, 600_000);
});
