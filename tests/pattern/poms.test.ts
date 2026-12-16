import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, FIT_EASE } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import { garmentPoms } from "@/lib/pattern/garmentPoms";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { pieceArea } from "@/lib/pattern/pieceArea";
import { widthAtLevel } from "@/lib/pattern/widthAtLevel";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { PomKey } from "@/types/pom";

const spec = (kind: GarmentKind): GarmentSpec => applyGarmentKind(DEFAULT_SPEC, kind);
const pom = (s: GarmentSpec, kind: GarmentKind, key: PomKey) => garmentPoms(draftPattern(s), kind).find((row) => row.key === key)?.cm;

describe("points of measure read off the pattern (plan B11)", () => {
  it("tee: chest is the body plus its ease, neck and armhole are the draft's own, the sleeve is all there", () => {
    const pattern = draftPattern(spec("tee"));
    const rows = garmentPoms(pattern, "tee");
    const at = (key: PomKey) => rows.find((row) => row.key === key)!.cm;
    expect(at("chest")).toBeCloseTo(DEFAULT_SPEC.measurements.chest + FIT_EASE.regular, 6);
    expect(at("neck")).toBeCloseTo(pattern.necklineLength, 6);
    // The draft samples its curves more finely than the outline does: they agree to 0.1 mm.
    expect(Math.abs(at("armhole") - pattern.armholeLength)).toBeLessThan(0.01);
    expect(at("shoulder")).toBeCloseTo(13, 6);
    for (const key of ["sleeveLength", "bicep", "capHeight", "sleeveOpening", "hem", "centreBackLength"] as PomKey[]) expect(at(key)).toBeGreaterThan(0);
    expect(rows.every((row) => Number.isFinite(row.cm))).toBe(true);
  });

  it("skirt and trousers: waist from the top edges, hip at the hip notch, the trouser seams as drafted", () => {
    const skirt = spec("skirt");
    expect(pom(skirt, "skirt", "waist")).toBeCloseTo(98, 6);
    expect(pom(skirt, "skirt", "hip")).toBeCloseTo(skirt.measurements.hip + FIT_EASE.regular / 2, 6);
    const pants = spec("pants");
    const pattern = draftPattern(pants);
    const front = pattern.pieces.find((piece) => piece.id === "pantsFront")!;
    expect(pom(pants, "pants", "waist")).toBeCloseTo(104, 6);
    expect(pom(pants, "pants", "inseam")).toBeCloseTo(edgeLength(front, "inseam"), 9);
    expect(pom(pants, "pants", "thigh")).toBeGreaterThan(pom(pants, "pants", "legOpening")!);
  });

  it("a sleeveless dress lists no sleeve; an edit by hand shows in the measurements", () => {
    const dress = garmentPoms(draftPattern(spec("dress")), "dress").map((row) => row.key);
    expect(dress).not.toContain("sleeveLength");
    const tee = spec("tee");
    const front = draftPattern(tee).pieces.find((piece) => piece.id === "front")!;
    const underarm = outlineSegments(front).find((at) => at.segment.edge === "armhole")!.end.name;
    const moved = { ...tee, pointMoves: { front: { [underarm]: { x: 1, y: 0 } } } };
    expect(pom(moved, "tee", "chest")! - pom(tee, "tee", "chest")!).toBeCloseTo(2, 6);
  });

  it("width at a level and piece area measure plain shapes exactly", () => {
    const square = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 3 }, { x: 0, y: 3 }];
    expect(widthAtLevel(square, 1.5)).toBe(4);
    expect(widthAtLevel(square, 5)).toBe(0);
    const band = draftPattern(spec("tee")).pieces.find((piece) => piece.id === "neckband")!;
    const area = pieceArea(band);
    const [length, width] = ["bandLength", "bandWidth"].map((kind) => band.dimensions.find((d) => d.kind === kind)!.value);
    expect(area.seam).toBeCloseTo(length * width, 6);
    expect(area.cut).toBeCloseTo((length + 2) * (width + 2), 6);
    expect(area.cloth).toBe(area.cut);
  });
});
