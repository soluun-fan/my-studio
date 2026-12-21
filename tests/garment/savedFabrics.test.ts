import { describe, expect, it } from "vitest";
import { savedFabricsSchema } from "@/app/(main)/studio/_features/savedFabricsSchema";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import { DEFAULT_SPEC } from "@/lib/constants";

// The fabric choices are kept in browser storage, checked on load (2026-12-15).
describe("saved fabric choices", () => {
  const saved = {
    material: "linen",
    tuning: { gsm: 210, bendingLengthCm: 2.4 },
    pieceFabrics: { sleeve: "denim", neckband: "silk" },
    colours: { denim: "#2a3b5c" },
    looks: { linen: { relief: 1.5, scale: 2 } },
  };

  it("read back as they were saved", () => {
    expect(savedFabricsSchema.parse(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });

  it("a fabric the studio does not have opens nothing", () => {
    expect(savedFabricsSchema.safeParse({ ...saved, material: "leather" }).success).toBe(false);
  });

  it("a tuning outside the sliders' range is dropped, the rest still opens", () => {
    const read = savedFabricsSchema.parse({ ...saved, tuning: { gsm: 5000 } });
    expect(read.tuning).toBeUndefined();
    expect(read.pieceFabrics).toEqual(saved.pieceFabrics);
  });

  // "wing" is no piece the studio drafts (collar was the example until the polo made it a piece, 1e73c8f).
  it("an unknown piece or a colour that is not #rrggbb is dropped on its own", () => {
    const read = savedFabricsSchema.parse({ ...saved, pieceFabrics: { wing: "silk" }, colours: { denim: "navy" } });
    expect(read).toEqual({ material: "linen", tuning: saved.tuning, pieceFabrics: {}, colours: {}, looks: saved.looks });
  });

  it("a save from before per-piece fabrics opens with none", () => {
    expect(savedFabricsSchema.parse({ material: "jersey" })).toEqual({ material: "jersey", pieceFabrics: {}, colours: {}, looks: {} });
  });

  it("a look outside its slider's range is dropped with the other looks, the rest still opens", () => {
    const read = savedFabricsSchema.parse({ ...saved, looks: { linen: { scale: 40 } } });
    expect(read.looks).toEqual({});
    expect(read.tuning).toEqual(saved.tuning);
  });

  it("keeps each piece's layer and collision thickness, and drops them alone when out of range", () => {
    const pieceContacts = { sleeve: { layer: 2, thicknessMm: 1.5 }, "free-1": { thicknessMm: 5 } };
    expect(savedFabricsSchema.parse({ ...saved, pieceContacts }).pieceContacts).toEqual(pieceContacts);
    const read = savedFabricsSchema.parse({ ...saved, pieceContacts: { sleeve: { layer: 10 } } });
    expect(read.pieceContacts).toBeUndefined();
    expect(read.pieceFabrics).toEqual(saved.pieceFabrics);
  });

  it("what is restored is what the drape service accepts", () => {
    const read = savedFabricsSchema.parse({ ...saved, pieceContacts: { sleeve: { layer: 1, thicknessMm: 2 } } });
    const mannequin = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
    const request = { spec: DEFAULT_SPEC, fabric: read.material, tuning: read.tuning, pieceFabrics: read.pieceFabrics, pieceContacts: read.pieceContacts, mannequin };
    expect(drapeRequestSchema.safeParse(request).success).toBe(true);
  });
});
