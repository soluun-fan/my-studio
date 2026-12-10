import { describe, expect, it } from "vitest";
import { adultDeelPrototypeOf } from "@/lib/deel/adultDeelPrototypeOf";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import type { AdultDeelDraft, AdultDeelPieceId } from "@/lib/deel/adultDeelTypes";

function piece(draft: AdultDeelDraft, id: AdultDeelPieceId) {
  const found = draft.pieces.find((item) => item.id === id);
  if (!found) throw new Error(`Missing prototype piece: ${id}`);
  return found;
}

describe("adult deel visual prototype", () => {
  it("lays out separate garment and facing pieces", () => {
    const draft = adultDeelPrototypeOf(DEEL_DEMO_INPUT);

    expect(draft.pieces.map((item) => item.id)).toEqual([
      "back",
      "front",
      "sleeve",
      "collar",
      "cuff",
      "cuffFacing",
      "facing",
    ]);
    expect(draft.pieces.every((item) => item.width > 0 && item.height > 0)).toBe(true);
  });

  it("responds to wearer length and sleeve entries", () => {
    const larger = adultDeelPrototypeOf({
      ...DEEL_DEMO_INPUT,
      measurements: {
        ...DEEL_DEMO_INPUT.measurements,
        length: DEEL_DEMO_INPUT.measurements.length + 10,
        sleeve: DEEL_DEMO_INPUT.measurements.sleeve + 10,
      },
    });
    const base = adultDeelPrototypeOf(DEEL_DEMO_INPUT);

    expect(piece(larger, "back").height).toBeGreaterThan(piece(base, "back").height);
    expect(piece(larger, "sleeve").height).toBeGreaterThan(piece(base, "sleeve").height);
  });
});
