import { describe, expect, it } from "vitest";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";

describe("pieceIdSchema", () => {
  it("accepts the dress's armhole band, so settings on it reach the drape", () => {
    expect(pieceIdSchema.safeParse("armholeBand").success).toBe(true);
    expect(pieceContactsSchema.safeParse({ armholeBand: { state: "frozen", layer: 1 } }).success).toBe(true);
  });
  it("still refuses an unknown piece", () => {
    expect(pieceIdSchema.safeParse("pocket").success).toBe(false);
  });
});
