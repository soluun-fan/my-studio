import { describe, expect, it } from "vitest";
import { fitMapBandLabels } from "@/app/(main)/studio/_features/fitMapBandLabels";
import { fitMapShares } from "@/app/(main)/studio/_features/fitMapShares";
import type { ClothFit } from "@/types/drape";

const fit: ClothFit = { stretch: [0, 0.05, 0.2], limit: [0, 0.5, 2], pressure: [0, 250, 900], strain: [0, 0.05, 0.3], stress: [-5, 50, 150] };
const part = { tightness: [0.1, 0.2, 0.3], fit };

describe("fit map shares", () => {
  it("keep the three earlier maps on their old scales: 10% stretch, the limit, 500 Pa", () => {
    expect(fitMapShares(part, "stretch")).toEqual([0, 0.5, 1]);
    expect(fitMapShares(part, "limit")).toEqual([0, 0.5, 1]);
    expect(fitMapShares(part, "pressure")).toEqual([0, 0.5, 1]);
  });
  it("colour strain on 10% and stress on 100 N/m, clamped to 0 … 1", () => {
    expect(fitMapShares(part, "strain")).toEqual([0, 0.5, 1]);
    expect(fitMapShares(part, "stress")).toEqual([0, 0.5, 1]);
  });
  it("fall back to the tightness without measured values", () => {
    expect(fitMapShares({ tightness: [0.4] }, "stress")).toEqual([0.4]);
  });
});

describe("fit map key", () => {
  it("labels five bands with six edges in the unit shown, the last as 'or more'", () => {
    expect(fitMapBandLabels("strain")).toEqual(["0", "2", "4", "6", "8", "10+"]);
    expect(fitMapBandLabels("stress")).toEqual(["0", "20", "40", "60", "80", "100+"]);
    expect(fitMapBandLabels("pressure")).toEqual(["0", "100", "200", "300", "400", "500+"]);
    expect(fitMapBandLabels("limit")).toEqual(["0", "20", "40", "60", "80", "100+"]);
  });
});
