import { describe, expect, it } from "vitest";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelDesignOf } from "@/lib/deel/deelDesignOf";
import { deelGarmentPieces } from "@/lib/deel/deelGarmentPieces";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { draftDeel } from "@/lib/deel/draftDeel";
import { deelPieceLayout } from "@/lib/deel/sheet/deelPieceLayout";
import { deelSheetText } from "@/lib/i18n/mn/deelSheetText";
import type { DeelPhotoReading } from "@/types/ai";

const reading: DeelPhotoReading = {
  isDeel: true,
  style: "modern",
  silhouette: "a_line",
  length: "ankle",
  collar: "stand",
  opening: "side_enger",
  closure: "knot_buttons",
  sleeves: "cut_in_one",
  cuff: "band",
  waist: "sash",
  decorations: ["none"],
  primaryColor: "#1f4e9c",
  summaryMn: "",
  confidence: "high",
};

describe("what the photo changes", () => {
  it("takes the flare from the silhouette within the source's range, the band cuff and the collar", () => {
    expect(deelDesignOf(reading)).toEqual({ hemFlare: DEEL_PATTERN_SETTINGS.flareBySilhouette.a_line, cuffBand: true, collar: true });
    expect(deelDesignOf({ ...reading, silhouette: "fitted", cuff: "plain", collar: "none" })).toEqual({ hemFlare: null, cuffBand: false, collar: false });
    expect(deelDesignOf(null)).toEqual({ hemFlare: null, cuffBand: false, collar: true });
    for (const cm of Object.values(DEEL_PATTERN_SETTINGS.flareBySilhouette)) expect(cm >= 6 && cm <= 10).toBe(true);
  });
});

describe("deel piece layout (true size SVG)", () => {
  const pieces = deelGarmentPieces(draftDeel(DEEL_DEMO_INPUT), deelDesignOf(reading), DEEL_PATTERN_SETTINGS.allowances);
  const layout = deelPieceLayout(pieces, { main: "#1f5fa8", accent: "#a0203a" }, deelSheetText.layout);

  it("is in millimetres, names every piece and paints the cuff in the contrast colour", () => {
    expect(layout.svg).toContain(`width="${layout.width}mm"`);
    for (const id of ["back", "outerFront", "innerFront", "collar", "cuff"] as const) expect(layout.svg).toContain(deelSheetText.layout.names[id]);
    expect(layout.svg).toContain('fill="#a0203a"');
    expect(layout.width).toBeGreaterThan(2 * DEEL_DEMO_INPUT.measurements.sleeve * 10);
  });

  it("is deterministic", () => {
    expect(deelPieceLayout(pieces, { main: "#1f5fa8", accent: "#a0203a" }, deelSheetText.layout).svg).toBe(layout.svg);
  });
});
