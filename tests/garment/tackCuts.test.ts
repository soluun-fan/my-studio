import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { pieceTacks } from "@/lib/garment/pieceTacks";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Tack } from "@/types/layers";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const design = designGarment(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), buildMannequin(wearerOf(DEFAULT_SPEC, FORM)));
const cut = cutGarment(design, DRAPE_PARTICLE_DISTANCE);
const particlesOf = (key: string) => new Set(cut.panels[design.pieces.findIndex((piece) => piece.key === key)].particleOf);
// Laid flat in a row, so neither sleeve is nearer for being where the cloth hangs.
const positions = new Float64Array(cut.sewnCount * 3);

// 1b's case (lanes-talk, 2026-12-16): front chest (1.1, 37) tacked to the wearer's right sleeve went to the left one.
describe("tacks on a piece cut twice hold the cut that was clicked (D8)", () => {
  const toSleeve = (cutKey?: string): Tack => ({ at: { x: 1.1, y: 37 }, to: { piece: "sleeve", at: { x: 0, y: 20 }, ...(cutKey ? { cut: cutKey } : {}) }, strength: 1 });

  it("holds the named sleeve at the other end", () => {
    for (const key of ["sleeveLeft", "sleeveRight"]) {
      const chain = pieceTacks(design, cut, positions, { front: { tacks: [toSleeve(key)] } })!;
      expect(chain.b.length).toBe(1);
      expect(particlesOf(key).has(chain.b[0])).toBe(true);
    }
  });

  it("starts on the named cut only; without one, on both", () => {
    const tack: Tack = { at: { x: 0, y: 20 }, to: { avatar: true }, strength: 1 };
    expect(pieceTacks(design, cut, positions, { sleeve: { tacks: [tack] } })!.a.length).toBe(2);
    const one = pieceTacks(design, cut, positions, { sleeve: { tacks: [{ ...tack, cut: "sleeveRight" }] } })!;
    expect(one.a.length).toBe(1);
    expect(particlesOf("sleeveRight").has(one.a[0])).toBe(true);
  });

  it("is checked in the drape request", () => {
    expect(pieceContactsSchema.safeParse({ front: { tacks: [toSleeve("sleeveRight")] } }).success).toBe(true);
    const empty = { ...toSleeve(), to: { piece: "sleeve", at: { x: 0, y: 20 }, cut: "" } };
    expect(pieceContactsSchema.safeParse({ front: { tacks: [empty] } }).success).toBe(false);
  });
});
