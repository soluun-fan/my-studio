import { describe, expect, it } from "vitest";
import { savedDesignSchema } from "@/app/(main)/studio/_features/savedDesignSchema";
import { COLOURWAYS_MAX, DEFAULT_SPEC } from "@/lib/constants";

const way = (fabricHex: string) => ({ fabricHex, print: "stripes", printHex: "#ffffff" });

// The CLO plan, item 6: colourways, the same garment kept in several colours.
describe("colourways", () => {
  it("a design saved before colourways opens with its one colour and nothing else", () => {
    expect(savedDesignSchema.parse({ spec: DEFAULT_SPEC, fabricHex: "#283552" })).toMatchObject({ colourways: [], colourway: 0 });
  });

  it("keeps every colourway and which one is shown", () => {
    const saved = savedDesignSchema.parse({ spec: DEFAULT_SPEC, ...way("#283552"), colourways: [way("#283552"), way("#8a1c1c")], colourway: 1 });
    expect(saved.colourways.map((each) => each.fabricHex)).toEqual(["#283552", "#8a1c1c"]);
    expect(saved.colourway).toBe(1);
  });

  it("refuses a save with more colourways than a design keeps, or a broken colour", () => {
    const many = Array.from({ length: COLOURWAYS_MAX + 1 }, () => way("#283552"));
    expect(savedDesignSchema.safeParse({ spec: DEFAULT_SPEC, fabricHex: null, colourways: many }).success).toBe(false);
    expect(savedDesignSchema.safeParse({ spec: DEFAULT_SPEC, fabricHex: null, colourways: [way("red")] }).success).toBe(false);
  });
});
