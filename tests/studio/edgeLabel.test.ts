import { describe, expect, it } from "vitest";
import { edgeLabel } from "@/app/(main)/studio/_features/edgeLabel";
import { withPieceContact } from "@/app/(main)/studio/_features/withPieceContact";

const words = { edges: { side: "Side seam", hem: "Hem", armhole: "Armhole" }, left: "left", right: "right", upper: "upper", lower: "lower", numbered: "Edge {n}" };

describe("edgeLabel", () => {
  it("names an edge, its side and its part as the 3D garment splits them", () => {
    expect(edgeLabel("hem", words)).toBe("Hem");
    expect(edgeLabel("sideLeft", words)).toBe("Side seam, left");
    expect(edgeLabel("armholeTop", words)).toBe("Armhole, upper");
    expect(edgeLabel("armholeTopLeft", words)).toBe("Armhole, upper, left");
    expect(edgeLabel("s3", words)).toBe("Edge 3");
    expect(edgeLabel("collarStand", words)).toBe("collarStand");
  });
});

describe("withPieceContact and elastic", () => {
  it("keeps elastic edges and drops the piece once its last one is taken off", () => {
    const on = withPieceContact({}, "front", { elastic: [{ edge: "hem", ratio: 0.7, strength: 0.5 }] });
    expect(on.front?.elastic).toHaveLength(1);
    expect(withPieceContact(on, "front", { elastic: [] })).toEqual({});
  });
});
