import { describe, expect, it } from "vitest";
import { measureSeams } from "@/app/(main)/studio/_features/measureSeams";
import { DEFAULT_SPEC } from "@/lib/constants";

describe("seam list lengths (C4/C5)", () => {
  it("a tee lists its seams as drafted, none off, the sleeve eased in and the neckband stretched", () => {
    const groups = measureSeams(DEFAULT_SPEC);
    expect(groups.map((group) => group.name)).toEqual(["shoulder", "shoulder", "side", "side", "armhole", "underarm", "armhole", "underarm", "neckband", "neckband", "bandJoin"]);
    expect(groups.every((group) => Math.abs(group.off) < 1e-9)).toBe(true);
    expect(groups.find((group) => group.name === "armhole")?.fit).toBe("eased");
    expect(groups.find((group) => group.name === "neckband")?.fit).toBe("stretched");
  });

  it("an edit that lengthens one side of a seam puts that seam off, and only that one", () => {
    // The front's hem corner (at the side seam) 2 cm lower: both side seams grow on the front only.
    const moved = { ...DEFAULT_SPEC, pointMoves: { front: { "side>hem": { x: 0, y: 2 } } } };
    const off = measureSeams(moved).filter((group) => Math.abs(group.off) > 0.3);
    expect(off.map((group) => `${group.name} ${group.place.side}`)).toEqual(["side left", "side right"]);
    expect(off[0].off).toBeGreaterThan(1.5);
  });
});
