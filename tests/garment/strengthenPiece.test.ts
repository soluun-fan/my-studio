import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { clothOf } from "@/lib/garment/clothOf";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { pieceSlots } from "@/lib/garment/pieceSlots";
import { pieceStiffen } from "@/lib/garment/pieceStiffen";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { PieceContacts } from "@/types/layers";

const design = designGarment(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } }));
const cut = cutGarment(design, DRAPE_PARTICLE_DISTANCE);
const front = design.pieces.findIndex(({ pieceId }) => pieceId === "front");
const hingesWith = (contacts?: PieceContacts) => {
  const mesh = { ...clothOf(design, cut, new Float64Array(cut.looseCount * 3), true), ...pieceSlots(design, cut, FABRIC_PRESETS.poplin, undefined, contacts) };
  return createDrapeState(mesh, FABRIC_PRESETS.poplin).hinges;
};

// CLO's Strengthen per piece (D2), from the Property Editor and the 3D menu, 2026-12-17.
describe("strengthen a piece from the drape request", () => {
  it("leaves the cloth as it was when no piece is strengthened", () => {
    expect(pieceStiffen(design, cut)).toBeUndefined();
    expect(pieceStiffen(design, cut, { front: { layer: 1, strengthen: 1 } })).toBeUndefined();
  });

  it("gives the strengthened piece's particles its factor, held to 1–20, and every other particle 1", () => {
    const stiffen = pieceStiffen(design, cut, { front: { strengthen: 50 } })!;
    const inFront = new Set(cut.panels[front].particleOf);
    for (let v = 0; v < stiffen.length; v++) expect(stiffen[v]).toBe(inFront.has(v) ? 20 : 1);
  });

  it("makes the hinges inside the piece that many times stiffer, and leaves hinges away from it alone", () => {
    const plain = hingesWith(), strong = hingesWith({ front: { strengthen: 4 } });
    const inFront = new Set(cut.panels[front].particleOf);
    let stiffer = 0;
    for (let h = 0; h < plain.a.length; h++) {
      const ratio = plain.compliance[h] / strong.compliance[h];
      const touches = inFront.has(plain.a[h]) || inFront.has(plain.b[h]);
      if (!touches) expect(ratio).toBe(1);
      else if (inFront.has(plain.a[h]) && inFront.has(plain.b[h])) { expect(ratio).toBeCloseTo(4, 9); stiffer++; }
    }
    expect(stiffer).toBeGreaterThan(100);
  });

  it("is checked by the drape request's schema: 1–20", () => {
    expect(pieceContactsSchema.safeParse({ front: { strengthen: 4 } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ front: { strengthen: 0.5 } }).success).toBe(false);
    expect(pieceContactsSchema.safeParse({ front: { strengthen: 21 } }).success).toBe(false);
  });
});
