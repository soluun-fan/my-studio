import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { DrapeRequest } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };
const { design, cut } = sewnGarmentOf(DEFAULT_SPEC, wearerOf(DEFAULT_SPEC, FORM));
const sleeve = design.pieces.findIndex((piece) => piece.pieceId === "sleeve");
const particlesOf = (k: number) => Array.from(cut.panels[k].particleOf);

describe("piece states (plan D2: CLO's Freeze and Deactivate)", () => {
  it("are checked in the drape request", () => {
    expect(pieceContactsSchema.safeParse({ sleeve: { state: "frozen" }, front: { state: "off" } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ sleeve: { state: "melted" } }).success).toBe(false);
  });

  it("a frozen sleeve stays where it was laid while the rest drapes", () => {
    const plain = settleGarment(request);
    const frozen = settleGarment({ ...request, pieceContacts: { sleeve: { state: "frozen" } } });
    const moved = (positions: Float64Array, start: Float64Array, k: number) => Math.max(...particlesOf(k).map((v) => Math.hypot(...[0, 1, 2].map((a) => positions[v * 3 + a] - start[v * 3 + a]))));
    const start = new Float64Array(frozen.mesh.positions);
    expect(moved(frozen.positions, start, sleeve)).toBe(0);
    expect(moved(plain.positions, plain.mesh.positions, sleeve)).toBeGreaterThan(0.01);
    expect(frozen.state.positions.every(Number.isFinite)).toBe(true);
  }, 600_000);

  it("a piece switched off is not cloth: no triangles, and the others drape without it", () => {
    const off = settleGarment({ ...request, pieceContacts: { sleeve: { state: "off" } } });
    const plain = settleGarment(request);
    // Both sleeves are pieces of the one sleeve pattern piece.
    const own = design.pieces.reduce((sum, piece, k) => sum + (piece.pieceId === "sleeve" ? cut.panels[k].triangles.length / 3 : 0), 0);
    expect(off.mesh.triangles.length / 3).toBe(plain.mesh.triangles.length / 3 - own);
    expect(off.mesh.corners.length).toBe(off.mesh.triangles.length * 2);
    expect(off.positions.every(Number.isFinite)).toBe(true);
  }, 600_000);
});
