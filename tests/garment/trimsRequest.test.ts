import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { prepareFall } from "@/lib/garment/prepareFall";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import type { SavedButtons } from "@/types/buttons";
import type { PieceContacts } from "@/types/layers";

const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const wearer = wearerOf(DEFAULT_SPEC, FORM);
const sewn = sewnGarmentOf(DEFAULT_SPEC, wearer);
const buttons: SavedButtons = {
  kind: "tee",
  holes: [{ id: "buttonhole-1", piece: "front", at: { x: 22, y: 26 }, lengthMm: 15, angle: 0 }],
  buttons: [
    { id: "button-1", piece: "sleeve", at: { x: 0, y: 20 }, sizeMm: 12, holes: 4, colour: "#f4f1ea", holeId: "buttonhole-1" },
    { id: "button-2", piece: "back", at: { x: 0, y: 40 }, sizeMm: 12, holes: 4, colour: "#f4f1ea" },
  ],
};
const tacked: PieceContacts = { back: { tacks: [{ at: { x: 0, y: 60 }, to: { avatar: true }, strength: 0.5 }] } };
const stateWith = (contacts?: PieceContacts, trims?: { buttons: SavedButtons }) =>
  prepareFall(sewn, sewn.loose, wearer, { main: FABRIC_PRESETS.jersey, contacts, trims }).state;

describe("trims in the drape request (G1 → engine2)", () => {
  it("holds a buttoned button as a tack after D8's tacks, both cuts of the sleeve; an unbuttoned one holds nothing", () => {
    const plain = stateWith(tacked).tacks!, buttoned = stateWith(tacked, { buttons }).tacks!;
    const own = plain.a.length;
    expect(Array.from(buttoned.a.slice(0, own))).toEqual(Array.from(plain.a));
    expect(Array.from(buttoned.strength.slice(0, own))).toEqual(Array.from(plain.strength));
    // The sleeve is cut twice, so the one buttoned button holds twice; button-2 has no hole.
    expect(buttoned.a.length - own).toBe(2);
    expect(Array.from(buttoned.b.slice(own)).every((other) => other >= 0)).toBe(true);
    expect(Array.from(buttoned.strength.slice(own))).toEqual([1, 1]);
  });

  it("changes nothing when there are no trims, or nothing is buttoned", () => {
    expect(stateWith().tacks).toBeUndefined();
    const loose = { ...buttons, buttons: buttons.buttons.map((button) => ({ ...button, holeId: undefined })) };
    expect(stateWith(undefined, { buttons: loose }).tacks).toBeUndefined();
  });

  it("is checked in the drape request", () => {
    const request = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };
    expect(drapeRequestSchema.safeParse({ ...request, trims: { buttons } }).success).toBe(true);
    const wrong = { ...buttons, buttons: [{ ...buttons.buttons[0], holeId: "buttonhole-9" }] };
    expect(drapeRequestSchema.safeParse({ ...request, trims: { buttons: wrong } }).success).toBe(false);
  });
});
