import { describe, expect, it } from "vitest";
import { savedDesignSchema } from "@/app/(main)/studio/_features/savedDesignSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import { printPlanSchema } from "@/lib/prints/printPlanSchema";
import type { FabricDye } from "@/types/fabric";

const garment: FabricDye = { hex: "#e6dac2", print: "stripes", printHex: "#283552" };

describe("print plan in the design (D-72)", () => {
  it("a piece's own colour and print are kept with the design and read back", () => {
    const prints = { pieces: { sleeve: { hex: "#b3262e", print: "olzii" } }, isOneWay: true, motif: { khee: "olzii", at: "centreBack", widthCm: 12 } };
    const read = savedDesignSchema.parse({ spec: { ...DEFAULT_SPEC, prints }, fabricHex: null });
    expect(read.spec.prints).toEqual(prints);
  });
  it("a broken part of the plan is dropped, the rest still opens", () => {
    const read = printPlanSchema.parse({ pieces: { front: { hex: "red" } }, border: { khee: "olzii", depthCm: 8 }, motif: { khee: "dragon", at: "centreBack", widthCm: 10 } });
    expect(read.border).toEqual({ khee: "olzii", depthCm: 8 });
    expect(read.motif).toBeUndefined();
    expect(read.pieces).toBeUndefined();
  });
  it("a piece without its own colours is cut from the garment's cloth; its own fields win, the rest follow the garment", () => {
    expect(pieceDyeOf(garment, undefined, "front")).toBe(garment);
    expect(pieceDyeOf(garment, { pieces: { sleeve: { print: "khas" } } }, "sleeve")).toEqual({ ...garment, print: "khas" });
  });
});
