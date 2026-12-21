import { describe, expect, it } from "vitest";
import { drapeGarment } from "@/lib/garment/drapeGarment";
import { garmentCrossings } from "./garmentCrossings";
import { settleDressedOver } from "./settleDressedOver";
import { VIDEO_TOP } from "./videoTop";

// Handover item 4 (the owner's CLO video, step 2): a top drawn by hand over the drafted tee, which stays on. The drawn halves are
// dressed last (`FreePiece.dressedLast`): put on over the finished tee as an outer layer, as CLO dresses an outer garment. Sewn
// together with the tee, this top gave 215 crossings, all of it through the tee (Claude 2-T3); sewn in a last stage of the same
// drape, still 154 (Claude PA, 2026-12-17).
const OVER_TEE = { ...VIDEO_TOP, freePieces: VIDEO_TOP.freePieces!.map((piece) => ({ ...piece, dressedLast: !piece.mirror })) };
const MANNEQUIN = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;

describe("drawn pieces dressed over the drafted tee", () => {
  const { over, innerCount: own, positions: p, triangles } = settleDressedOver({ spec: OVER_TEE, fabric: "jersey", mannequin: MANNEQUIN });

  it("settles: every position finite", () => {
    expect(Array.from(over.positions).every(Number.isFinite)).toBe(true);
  });

  it("the top stays outside the tee: no cloth through cloth, in either garment or between them", () => {
    const where = new Map<string, number>();
    const count = garmentCrossings(p, triangles, ([a], t) => {
      const pair = `${a < own ? "tee" : "top"} through ${triangles[t] < own ? "tee" : "top"}`;
      where.set(pair, (where.get(pair) ?? 0) + 1);
    });
    expect(count, JSON.stringify([...where])).toBe(0);
  });

  it("drapes as one garment: the tee's pieces and the top's, every point finite", () => {
    const { parts } = drapeGarment({ spec: OVER_TEE, fabric: "jersey", mannequin: MANNEQUIN });
    const keys = parts.map((part) => part.key);
    expect(keys).toEqual(expect.arrayContaining(["front", "back", "free-1", "free-2", "free-3", "free-4"]));
    expect(parts.every((part) => part.position.every(Number.isFinite))).toBe(true);
  });
}, 900000);
