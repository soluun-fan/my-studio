import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";

const styled = (style: object, kind?: "tee" | "dress" | "skirt" | "pants") => ({ ...DEFAULT_SPEC, ...(kind && { kind }), style: { ...DEFAULT_SPEC.style, ...style } });

describe("the edges a generated part can be sewn to", () => {
  it("follow the garment", () => {
    expect(partEdgesOf(DEFAULT_SPEC)).toEqual(["neckline", "sleeveHem", "hem"]);
    // A sleeveless dress's armholes take a flutter or cap sleeve (D-67); one with sleeves has none to give.
    expect(partEdgesOf(styled({}, "dress"))).toEqual(["neckline", "armhole", "waist", "hem"]);
    expect(partEdgesOf(styled({ dressSleeve: "short" }, "dress"))).toEqual(["neckline", "sleeveHem", "waist", "hem"]);
    expect(partEdgesOf(styled({ neckline: "offShoulder" }, "dress"))).toContain("neckline");
    expect(partEdgesOf(styled({}, "skirt"))).toEqual(["waist", "hem"]);
    // A trouser hem's ruffle lies in a heap on the floor (D-59).
    expect(partEdgesOf(styled({}, "pants"))).toEqual(["waist"]);
  });
  it("leave out a neckline that opens, and everything on a drawn-only garment", () => {
    expect(partEdgesOf(styled({ collar: "polo" }))).not.toContain("neckline");
    expect(partEdgesOf(styled({ backZip: true }))).not.toContain("neckline");
    expect(partEdgesOf({ ...DEFAULT_SPEC, isDrawnOnly: true })).toEqual([]);
  });
});
