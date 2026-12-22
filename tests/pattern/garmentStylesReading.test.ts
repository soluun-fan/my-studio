import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import type { TeePhotoReading } from "@/types/ai";

// D-79: a photo's skirt shape opens on a skirt, flares open flared, a three-quarter sleeve stays three-quarter on a dress.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READING: TeePhotoReading = {
  garment: "skirt", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("short"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), lengthClass: seen("medium"), fabric: seen("jersey"), clothKind: seen("knit"), clothWeight: seen("medium"), clothDrape: seen("soft"), clothSheen: seen("matt"), clothStretch: seen("some"), clothSurface: seen("smooth"),
  print: seen("plain"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
};

describe("styles read from a photo (D-79)", () => {
  it("a skirt opens flared as the half circle, gathered as the dirndl, straight as drafted", () => {
    expect(readingToSpec({ ...READING, skirtShape: seen("flared") }, DEFAULT_SPEC).style.skirt).toBe("flared");
    expect(readingToSpec({ ...READING, skirtShape: seen("gathered") }, DEFAULT_SPEC).style.skirt).toBe("gathered");
    const circle = { ...DEFAULT_SPEC, kind: "skirt" as const, style: { ...DEFAULT_SPEC.style, skirt: "circle" as const } };
    expect(readingToSpec(READING, circle).style.skirt).toBeUndefined();
  });

  it("flares open as the flared leg; a dress's three-quarter sleeve stays three-quarter", () => {
    expect(readingToSpec({ ...READING, garment: "pants", legShape: seen("flared") }, DEFAULT_SPEC).style.legShape).toBe("flared");
    expect(readingToSpec({ ...READING, garment: "dress", sleeve: seen("three_quarter") }, DEFAULT_SPEC).style.dressSleeve).toBe("threeQuarter");
  });
});
