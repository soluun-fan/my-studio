import { describe, expect, it } from "vitest";
import { lengthIn } from "@/app/(main)/studio/_features/lengthIn";

describe("studio settings: units (A9)", () => {
  it("shows lengths in cm to a millimetre, or in inches to a hundredth", () => {
    expect(lengthIn(12.34, "cm")).toBe("12.3 cm");
    expect(lengthIn(2.54, "in")).toBe("1.00 in");
    expect(lengthIn(41.4, "in")).toBe("16.30 in");
  });
});
