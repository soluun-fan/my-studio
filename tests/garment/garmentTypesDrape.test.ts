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
// The shirt and the trench coat open collarless (D-93): the jacket's shirt collar tangled at the neck in poplin (29) and in wool at 95 cm (43).
const CASES: [GarmentType, FabricId, number?][] = [["shirt", "poplin"], ["cardigan", "jersey"], ["trench_coat", "wool", 95]];

describe.each(CASES)("a photo of a %s, made in %s", (type, fabric, length) => {
  const read = readingToSpec(readingOfType({ ...READ, garmentType: type }), DEFAULT_SPEC);
  const spec = length ? { ...read, measurements: { ...read.measurements, length } } : read;
  const { positions, mesh } = settleGarment({ spec, fabric, mannequin: FORM });

  it("settles with no cloth through cloth", () => {
    expect(spec.kind).toBe("jacket");
    expect(positions.every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  });
}, 900_000);
