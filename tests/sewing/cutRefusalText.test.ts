import { describe, expect, it } from "vitest";
import { internalLineText as en } from "@/lib/i18n/en/internalLineText";
import { internalLineText as mn } from "@/lib/i18n/mn/internalLineText";
import type { CutRefusal } from "@/types/cutPiece";

/** Every reason `cutPieceAlong` can give (B9). */
const REASONS: Record<CutRefusal, true> = {
  "bad-request": true, "no-such-line": true, "linked-mirror": true, "not-a-cut-line": true, "closed-shape": true, "not-a-drawn-piece": true,
  "end-off-edge": true, "ends-together": true, "leaves-piece": true, "half-too-small": true, "too-many-pieces": true,
};

describe("a refused cut is said in words (B9 studio side)", () => {
  it("every reason has a sentence in English and Mongolian", () => {
    const reasons = Object.keys(REASONS).sort();
    expect(Object.keys(en.refusals).sort()).toEqual(reasons);
    expect(Object.keys(mn.refusals).sort()).toEqual(reasons);
    for (const reason of reasons as CutRefusal[]) expect(mn.refusals[reason]).not.toBe(en.refusals[reason]);
  });
});
