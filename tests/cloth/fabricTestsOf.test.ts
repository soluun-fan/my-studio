import { describe, expect, it } from "vitest";
import { fabricTestsOf } from "@/app/(main)/studio/_features/fabricTestsOf";

describe("test results typed into the form", () => {
  it("keeps numbers above zero, a decimal comma too, and leaves blank boxes out", () => {
    expect(fabricTestsOf({ gsm: " 180 ", bendingWarpCm: "1,6", bendingWeftCm: "", extensionWarpPct: undefined }))
      .toEqual({ tests: { gsm: 180, bendingWarpCm: 1.6 }, invalid: [] });
  });

  it("marks what is not a positive number", () => {
    expect(fabricTestsOf({ gsm: "abc", bendingWarpCm: "0", extensionWeftPct: "-3", biasExtensionPct: "2" }))
      .toEqual({ tests: { biasExtensionPct: 2 }, invalid: ["gsm", "bendingWarpCm", "extensionWeftPct"] });
  });
});
