import { describe, expect, it } from "vitest";
import { pieceFabricsSchema } from "@/lib/cloth/pieceFabricsSchema";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { pieceFabricSlots } from "@/lib/garment/pieceFabricSlots";

// A piece drawn by hand can be cut from a fabric of its own (the belt types need it: leather, suede, webbing), as drafted pieces can.
describe("fabric for a drawn piece", () => {
  const design = { pieces: [{ pieceId: "front" }, { pieceId: "free-2" }] } as Parameters<typeof pieceFabricSlots>[0];
  const cut = { sewnCount: 5, panels: [{ particleOf: [0, 1, 2] }, { particleOf: [3, 4] }] } as unknown as Parameters<typeof pieceFabricSlots>[1];

  it("gives the drawn piece's points its own fabric; the rest stay the garment's", () => {
    const slots = pieceFabricSlots(design, cut, FABRIC_PRESETS.jersey, { "free-2": "fauxLeather" });
    expect(slots.fabrics).toEqual([FABRIC_PRESETS.jersey, FABRIC_PRESETS.fauxLeather]);
    expect(Array.from(slots.cloth!)).toEqual([0, 0, 0, 1, 1]);
  });

  it("with no fabric of its own, nothing changes", () => {
    expect(pieceFabricSlots(design, cut, FABRIC_PRESETS.jersey, {})).toEqual({});
  });

  it("the drape request may name drawn pieces, by id only", () => {
    expect(pieceFabricsSchema.safeParse({ "free-3": "suede", front: "denim" }).success).toBe(true);
    expect(pieceFabricsSchema.safeParse({ "free-x": "suede" }).success).toBe(false);
    expect(pieceFabricsSchema.safeParse({ elbow: "suede" }).success).toBe(false);
  });
});
