import { describe, expect, it } from "vitest";
import { clayControlAt } from "@/app/(main)/studio/_features/clayControlAt";
import { clayCorners } from "@/app/(main)/studio/_features/clayCorners";
import { clayDeform } from "@/app/(main)/studio/_features/clayDeform";
import { clayLabel } from "@/app/(main)/studio/_features/clayLabel";
import { clayRange } from "@/app/(main)/studio/_features/clayRange";
import { claySeamsHold } from "@/app/(main)/studio/_features/claySeamsHold";
import { withClay } from "@/app/(main)/studio/_features/withClay";
import { DEFAULT_SPEC } from "@/lib/constants";
import { shapeText as en } from "@/lib/i18n/en/shapeText";
import { shapeText as mn } from "@/lib/i18n/mn/shapeText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { AvatarMeasures } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { ClayControl, ClayFrame, ClayWay } from "@/types/shaping";

/** A body 1.77 m tall: its chest, waist and hip heights (m), and a tee from 1.5 m down to 0.85 m. */
const FRAME: ClayFrame = { top: 1.5, bottom: 0.85, landmarks: { bustY: 1.28, waistY: 1.08, hipY: 0.92, crotchY: 0.82 } };
const BODY = { height: 177, bust: 84, waist: 62, hip: 89, upperArm: 27 } as AvatarMeasures;
const tee: GarmentSpec = { ...DEFAULT_SPEC, kind: "tee" };
const skirt: GarmentSpec = { ...DEFAULT_SPEC, kind: "skirt", measurements: { ...DEFAULT_SPEC.measurements, length: 60 } };
const at = (spec: GarmentSpec, piece: string, y: number, way: ClayWay, frame = FRAME) => clayControlAt(spec, { piece, y, way }, frame)?.control ?? null;

describe("clayControlAt: where a press goes", () => {
  it("a drag down anywhere on the body makes the garment longer, one cm per cm", () => {
    for (const y of [1.4, 1.1, 0.87]) expect(clayControlAt(tee, { piece: "front", y, way: "down" }, FRAME)).toEqual({ control: { kind: "length" }, perCm: 1, way: "down" });
    expect(at(tee, "back", 1.0, "down")).toEqual({ kind: "length" });
  });
  it("a drag down a sleeve makes it longer; out, wider at its end (2π cm round per cm pulled)", () => {
    expect(at(tee, "sleeve", 1.3, "down")).toEqual({ kind: "sleeve" });
    expect(clayControlAt(tee, { piece: "sleeve", y: 1.3, way: "out" }, FRAME)?.perCm).toBeCloseTo(2 * Math.PI);
    expect(at(tee, "sleeve", 1.3, "out")).toEqual({ kind: "sleeveWidth" });
  });
  it("a drag out at a height takes the nearest girth the garment has, four cm round per cm pulled", () => {
    expect(at(tee, "front", 1.3, "out")).toEqual({ kind: "girth", key: "chest" });
    expect(at(tee, "back", 1.1, "out")).toEqual({ kind: "girth", key: "waist" });
    expect(at(tee, "front", 0.96, "out")).toEqual({ kind: "girth", key: "hip" });
    expect(clayControlAt(tee, { piece: "front", y: 1.1, way: "out" }, FRAME)?.perCm).toBe(4);
    // A skirt has no chest: high on it is its waist.
    expect(at(skirt, "skirtFront", 1.3, "out", { ...FRAME, top: 1.1, bottom: 0.5 })).toEqual({ kind: "girth", key: "waist" });
  });
  it("a drag out near the hem widens the hem on front and back alike", () => {
    expect(at(tee, "front", 0.86, "out")).toEqual({ kind: "hemWidth", pieces: ["front", "back"] });
    expect(at(skirt, "skirtBack", 0.52, "out", { ...FRAME, top: 1.1, bottom: 0.5 })).toEqual({ kind: "hemWidth", pieces: ["skirtFront", "skirtBack"] });
  });
  it("nothing where a drag shapes nothing: parts keep their own grips, the neckline, a trouser leg's width, a drawn garment", () => {
    const ruffled: GarmentSpec = { ...tee, addedParts: [{ id: "part-1", kind: "edge", on: "hem", depth: 8, gather: 1.6, flare: 1 }] } as unknown as GarmentSpec;
    expect(at(ruffled, "part-1", 0.8, "down")).toBeNull();
    expect(at(tee, "neckband", 1.45, "out")).toBeNull();
    expect(at({ ...tee, kind: "pants" }, "pantsFront", 0.5, "out")).toBeNull();
    expect(at({ ...tee, isDrawnOnly: true }, "front", 1.1, "down")).toBeNull();
    expect(at(tee, "free-1", 1.1, "down")).toBeNull();
  });
  it("a dress sleeve has no length of its own on the size chart: only its width", () => {
    const dress: GarmentSpec = { ...DEFAULT_SPEC, kind: "dress", style: { ...DEFAULT_SPEC.style, dressSleeve: "short" } };
    expect(at(dress, "sleeve", 1.3, "down")).toBeNull();
    expect(at(dress, "sleeve", 1.3, "out")).toEqual({ kind: "sleeveWidth" });
  });
});

describe("clayRange and withClay: the pattern edit and its limits", () => {
  it("a girth stops at the avatar's own, and at the size chart's top", () => {
    const range = clayRange(tee, { kind: "girth", key: "waist" }, BODY);
    expect(range).toMatchObject({ value: 82, min: 62, max: 140, floor: "body" });
    expect(clayRange(tee, { kind: "girth", key: "chest" }, null)).toMatchObject({ min: 70, floor: "range" });
    // Already under the body: it may stay or come back, never jump.
    expect(clayRange({ ...tee, measurements: { ...tee.measurements, waist: 58 } }, { kind: "girth", key: "waist" }, BODY)?.min).toBe(58);
  });
  it("a length or girth is the size's own number, so front and back are drafted alike", () => {
    expect(withClay(tee, { kind: "girth", key: "waist" }, 79).measurements.waist).toBe(79);
    expect(withClay(tee, { kind: "length" }, 74).measurements.length).toBe(74);
    expect(draftPattern(withClay(tee, { kind: "girth", key: "chest" }, 90)).seamMismatch).toBeLessThanOrEqual(0.2);
  });
  it("a wider hem moves the four side hem corners out by a quarter each, and the seams still match", () => {
    const control: ClayControl = { kind: "hemWidth", pieces: ["front", "back"] };
    const wider = withClay(tee, control, 12);
    expect(wider.pointMoves?.front?.["side>hem"]).toEqual({ x: 3, y: 0 });
    expect(wider.pointMoves?.back?.["side>hem"]).toEqual({ x: 3, y: 0 });
    expect(clayRange(wider, control, BODY)?.value).toBe(12);
    expect(claySeamsHold(tee, wider)).toBe(true);
    expect(withClay(wider, control, 0).pointMoves).toEqual({ front: {}, back: {} });
  });
  it("a moved corner keeps how far it was moved up or down by hand", () => {
    const moved: GarmentSpec = { ...tee, pointMoves: { front: { "side>hem": { x: 1, y: 2 } } } };
    expect(withClay(moved, { kind: "hemWidth", pieces: ["front", "back"] }, 8).pointMoves?.front?.["side>hem"]).toEqual({ x: 2, y: 2 });
  });
  it("seams that no longer match stop the drag", () => {
    const lopsided: GarmentSpec = { ...tee, pointMoves: { front: { "side>hem": { x: 6, y: 0 } } } };
    expect(claySeamsHold(tee, lopsided)).toBe(false);
  });
  it("a sleeve end widens on both underarm corners and never gets narrower than the arm with room", () => {
    const corners = clayCorners(tee, { kind: "sleeveWidth" });
    expect(corners.map(({ outward }) => outward).sort()).toEqual([-1, 1]);
    const wider = withClay(tee, { kind: "sleeveWidth" }, 4);
    expect(Object.values(wider.pointMoves?.sleeve ?? {}).map(({ x }) => Math.abs(x))).toEqual([2, 2]);
    const range = clayRange(tee, { kind: "sleeveWidth" }, BODY)!;
    const drafted = Math.abs(corners[0].at.x - corners[1].at.x);
    expect(drafted + range.min).toBeCloseTo(Math.min(drafted, BODY.upperArm + 3));
    expect(claySeamsHold(tee, wider)).toBe(true);
  });
  it("a hem drag on a skirt keeps its side seams equal too", () => {
    expect(claySeamsHold(skirt, withClay(skirt, { kind: "hemWidth", pieces: ["skirtFront", "skirtBack"] }, 20))).toBe(true);
  });
});

describe("clayDeform and clayLabel: the clay feel", () => {
  it("moves the grabbed point fully, its neighbours less, far points not at all", () => {
    const from = [0, 0, 0, 0.05, 0, 0, 1, 0, 0], into = [...from];
    clayDeform(from, into, [0, 0, 0], [0, -0.1, 0], 0.1);
    expect(into[1]).toBeCloseTo(-0.1);
    expect(into[4]).toBeLessThan(0);
    expect(into[4]).toBeGreaterThan(-0.1);
    expect(into.slice(6)).toEqual([1, 0, 0]);
  });
  it("says what changes and by how much, in both languages", () => {
    expect(clayLabel({ kind: "girth", key: "waist" }, -3, en.clay)).toBe("Waist −3 cm");
    expect(clayLabel({ kind: "length" }, 4.5, en.clay)).toBe("Length +4.5 cm");
    expect(clayLabel({ kind: "girth", key: "waist" }, -3, mn.clay)).toBe("Бэлхүүс −3 см");
  });
});
