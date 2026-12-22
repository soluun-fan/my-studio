import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { DEFAULT_SPEC, NECK_TO_WAIST_CM } from "@/lib/constants";
import { wearerOf } from "@/lib/garment/wearerOf";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { undraftedDetailsOf } from "@/lib/pattern/undraftedDetailsOf";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec, PatternPiece } from "@/types/pattern";

// The hood (D-58, ALD p.157 simple hood) as the studio drafts it, checks it, links it, reads it from a photo and sews it.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READING: TeePhotoReading = {
  garment: "tee", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("long"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("medium"), fabric: seen("jersey"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("knit"), clothWeight: seen("heavy"), clothDrape: seen("stiff"), clothSheen: seen("matt"), clothStretch: seen("some"), clothSurface: seen("smooth"),
  print: seen("plain"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: ["hood"],
};
const HOODED: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "hood" } };
const MANNEQUIN = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
/** The length (cm) of the outline segments tagged `edge`. */
const edgeLength = (piece: PatternPiece, edge: string) => {
  let from = piece.start, length = 0;
  for (const segment of piece.outline) {
    if (segment.edge === edge) length += polylineLength(flattenOutline(from, [segment]).points);
    from = segment.to;
  }
  return length;
};

describe("the hood (D-58)", () => {
  const pattern = draftPattern(HOODED);
  const hood = pattern.pieces.find(({ id }) => id === "hood")!;

  it("is drafted as ALD p.157 says, a pair, in place of the neckband and with no placket", () => {
    expect(hood.cut).toBe("pair");
    expect(pattern.pieces.map(({ id }) => id)).not.toContain("neckband");
    expect(pattern.pieces.map(({ id }) => id)).not.toContain("placket");
    expect(pattern.pieces.find(({ id }) => id === "front")!.outline.some(({ edge }) => edge === "placket")).toBe(false);
    // 0–1 = ¾ nape-to-waist + 4: the height from the top line to the centre back neck.
    expect(hood.start.y).toBeCloseTo(0.75 * NECK_TO_WAIST_CM + 4, 6);
    // Its neck edge is the whole half neckline, its back part the back neckline (the curves add a few mm to the straight lines).
    const back = pattern.pieces.find(({ id }) => id === "back")!;
    expect(edgeLength(hood, "neckBack") + edgeLength(hood, "neckFront")).toBeCloseTo(pattern.necklineLength / 2, 0);
    expect(edgeLength(hood, "neckBack")).toBeCloseTo(edgeLength(back, "neck"), 0);
    expect(new Set(hood.outline.map(({ edge }) => edge))).toEqual(new Set(["neckBack", "neckFront", "front", "crown"]));
    expect(hood.outline.filter(({ isHem }) => isHem).map(({ edge }) => edge)).toEqual(["front"]);
  });

  it("has the book's hoodie neckline: 1 cm wider along each shoulder, the front 1 cm lower (ALD p.154 ref. 3)", () => {
    const plain = draftPattern(DEFAULT_SPEC), of = (from: typeof plain, id: string) => from.pieces.find((piece) => piece.id === id)!;
    for (const id of ["front", "back"]) expect(edgeLength(of(plain, id), "shoulder") - edgeLength(of(pattern, id), "shoulder")).toBeCloseTo(1, 6);
    expect(of(pattern, "front").start.y - of(plain, "front").start.y).toBeCloseTo(1, 6);
    expect(of(pattern, "back").start.y).toBeCloseTo(of(plain, "back").start.y, 6);
  });

  it("passes the band check as the whole neckline; a woven neck still has to pass the head", () => {
    expect(pattern.neckbandLength).toBe(pattern.necklineLength);
    expect(patternChecks(pattern, "jersey").isBandOk).toBe(true);
    expect(patternChecks(pattern, "fleece").isBandOk).toBe(true);
    expect(patternChecks(pattern, "poplin").isNeckOpeningOk).toBe(false);
  });

  it("opens from a photo that shows a hood, with no zip, and is no longer listed as not drafted; its zip and front pocket still are", () => {
    expect(undraftedDetailsOf("tee", ["hood", "zip", "pockets"])).toEqual(["zip", "pockets"]);
    expect(readingToSpec({ ...READING, details: ["hood", "pockets"] }, DEFAULT_SPEC).style.hasPocket).toBeUndefined();
    expect(readingToSpec(READING, DEFAULT_SPEC).style).toMatchObject({ collar: "hood", closure: undefined });
    expect(readingToSpec({ ...READING, details: ["hood", "zip"] }, DEFAULT_SPEC).style).toMatchObject({ collar: "hood", closure: undefined });
    expect(readingToSpec({ ...READING, details: [] }, HOODED).style.collar).toBeUndefined();
  });

  it("keeps its hood through a studio link", () => {
    const params = Object.fromEntries(new URLSearchParams(studioSpecHref(HOODED).split("?")[1]));
    expect(readSpecParams(params)?.style.collar).toBe("hood");
  });

  it("asks for the head in the collision form, and only a hooded tee does", () => {
    expect(wearerOf(HOODED, MANNEQUIN).hasHood).toBe(true);
    expect("hasHood" in wearerOf(DEFAULT_SPEC, MANNEQUIN)).toBe(false);
    expect("hasHood" in wearerOf({ ...HOODED, kind: "dress" }, MANNEQUIN)).toBe(false);
  });

  it("is cut twice and sewn on in place of the neckband, in both languages", () => {
    for (const text of [en, mn]) {
      const steps = buildSewingSteps(HOODED, text, "halfFold");
      expect(steps.map(({ title }) => title)).toContain(text.steps.hood.title);
      expect(steps.map(({ title }) => title)).not.toContain(text.steps.crew.title);
      expect(steps.map(({ title }) => title)).not.toContain(text.steps.placket.title);
      expect(steps[0].detail).toContain(text === en ? "HOOD" : "ЮҮДЭН");
    }
  });
});
