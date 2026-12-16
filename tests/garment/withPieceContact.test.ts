import { describe, expect, it } from "vitest";
import { withPieceContact } from "@/app/(main)/studio/_features/withPieceContact";

describe("a piece's simulation settings in the Property Editor (plan D2, D3, D6)", () => {
  it("merges shrinkage and state into the piece's layer and thickness", () => {
    const layered = withPieceContact({}, "sleeve", { layer: 2 });
    const shrunk = withPieceContact(layered, "sleeve", { weftPct: 95 });
    expect(withPieceContact(shrunk, "sleeve", { state: "frozen" })).toEqual({ sleeve: { layer: 2, weftPct: 95, state: "frozen" } });
  });

  it("leaves out plain values, and a piece with nothing left", () => {
    const set = { sleeve: { warpPct: 110, state: "off" as const }, front: { layer: 1 } };
    expect(withPieceContact(set, "sleeve", { warpPct: 100 })).toEqual({ sleeve: { state: "off" }, front: { layer: 1 } });
    expect(withPieceContact(set, "sleeve", { warpPct: 100, state: undefined })).toEqual({ front: { layer: 1 } });
    expect(withPieceContact({}, "back", { weftPct: 100, layer: 0 })).toEqual({});
  });
});
