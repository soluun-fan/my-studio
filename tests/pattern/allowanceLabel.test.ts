import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { allowanceLabelOf } from "@/lib/pattern/allowanceLabelOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { hemAllowanceOf } from "@/lib/pattern/hemAllowanceOf";

// Seamstress review 2026-12-23: every piece said "Hem 2.5 cm", a bias strip and a collar with no hem and the deel with its 3 cm hem too.
const piece = (kind: Parameters<typeof applyGarmentKind>[1], id: string) => draftPattern(applyGarmentKind(DEFAULT_SPEC, kind)).pieces.find((candidate) => candidate.id === id)!;
const en = getDictionary("en").pattern, mn = getDictionary("mn").pattern;

describe("the allowance printed on each piece", () => {
  it("a tee front and sleeve state the hem they are cut with", () => {
    expect(hemAllowanceOf(piece("tee", "front"))).toBe(2.5);
    expect(allowanceLabelOf(piece("tee", "front"), en)).toBe("Seam 1 cm included · Hem 2.5 cm");
    expect(hemAllowanceOf(piece("tee", "sleeve"))).toBe(2.5);
  });

  it("a band, a collar and a bias strip print no hem", () => {
    expect(allowanceLabelOf(piece("tee", "neckband"), en)).toBe("Seam 1 cm included");
    expect(hemAllowanceOf(piece("deel", "deelCollar"))).toBeNull();
    expect(allowanceLabelOf(piece("deel", "deelHemEdging"), mn)).toBe("Оёдол 0 см орсон");
  });

  it("the deel's body prints its own 3 cm hem", () => {
    expect(allowanceLabelOf(piece("deel", "deelBody"), mn)).toBe("Оёдол 1 см орсон · Доод зах 3 см");
  });
});
