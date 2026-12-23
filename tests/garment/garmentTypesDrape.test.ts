import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { readingOfType } from "@/lib/pattern/readingOfType";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import type { TeePhotoReading } from "@/types/ai";
import type { FabricId } from "@/types/fabric";
import type { GarmentType } from "@/types/garmentType";
import { garmentCrossings } from "./garmentCrossings";

// D-93: the garment types that open the casual jacket in a cloth or length jacketDrape does not cover: a shirt in shirting, a cardigan
// in knit, a trench coat at the jacket's longest. Each is the spec the photo reading makes.
const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const seen = <Value,>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READ: TeePhotoReading = {
  garment: "other", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("long"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("medium"),
  fabric: seen("poplin"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"),
  sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"), clothWeight: seen("light"),
  clothDrape: seen("soft"), clothSheen: seen("matt"), clothStretch: seen("none"), clothSurface: seen("smooth"), print: seen("plain"),
  garmentBox: { left: 200, top: 100, right: 800, bottom: 800 }, details: [],
};
/**
 * `crosses`: a known defect, not of the mapping: the casual jacket's shirt collar (D-60) tangles its fall through its stand, the back and
 * the front at the neck in poplin (29), linen and denim without a pocket (2), wool at 65 cm (30) and 95 cm (43), clean only in denim with
 * a pocket (jacketDrape) and wool at 80 cm (probe, 2026-12-23). Any jacket photo with a collar, or the collar picked by hand, meets it.
 * Marked failing so the test turns red, to be flipped, once the collar drapes clean.
 */
const CASES: [GarmentType, FabricId, number | undefined, boolean][] = [["shirt", "poplin", undefined, true], ["cardigan", "jersey", undefined, false], ["trench_coat", "wool", 95, true]];

describe.each(CASES)("a photo of a %s, made in %s", (type, fabric, length, crosses) => {
  const read = readingToSpec(readingOfType({ ...READ, garmentType: type }), DEFAULT_SPEC);
  const spec = length ? { ...read, measurements: { ...read.measurements, length } } : read;
  const { positions, mesh } = settleGarment({ spec, fabric, mannequin: FORM });

  (crosses ? it.fails : it)("settles with no cloth through cloth", () => {
    expect(spec.kind).toBe("jacket");
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  });
}, 900_000);
