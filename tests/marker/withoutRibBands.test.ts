import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { withoutRibBands } from "@/lib/pattern/withoutRibBands";

describe("pieces cut from the main fabric (marker, yardage)", () => {
  it("leaves out the rib bands and keeps every other piece in order", () => {
    const pieces = [{ id: "front" }, { id: "neckband" }, { id: "sleeve" }, { id: "waistband" }, { id: "back" }];
    expect(withoutRibBands(pieces).map((piece) => piece.id)).toEqual(["front", "sleeve", "back"]);
  });

  it("drops the tee's neckband from its drafted pieces", () => {
    const pieces = draftPattern(DEFAULT_SPEC).pieces;
    const ids = withoutRibBands(pieces).map((piece) => piece.id);
    expect(ids).not.toContain("neckband");
    expect(ids.length).toBe(pieces.filter((piece) => piece.id !== "neckband" && piece.id !== "waistband").length);
    expect(ids.length).toBeGreaterThan(0);
  });
});
