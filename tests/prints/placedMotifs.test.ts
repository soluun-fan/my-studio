import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { reviewChoices } from "@/app/(main)/studio/_features/reviewChoices";
import { PHOTO_PARTS } from "@/lib/ai/photoParts";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { EXTRAS_PHOTO_PROMPT } from "@/lib/ai/extrasPhotoPrompt";
import { TEE_PHOTO_PROMPT } from "@/lib/ai/teePhotoPrompt";
import { DEFAULT_SPEC } from "@/lib/constants";
import { PHOTO_CROP } from "@/lib/photo/photoCropSettings";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { badgePlacement } from "@/lib/prints/badgePlacement";
import { motifPlacement } from "@/lib/prints/motifPlacement";
import { placedMotifOf } from "@/lib/prints/placedMotifOf";
import { printPlanSchema } from "@/lib/prints/printPlanSchema";
import { withChosenMotif } from "@/lib/prints/withChosenMotif";
import { withPlacedMotif } from "@/lib/prints/withPlacedMotif";
import type { PlacedMotif } from "@/types/prints";

vi.mock("server-only", () => ({}));

const PLACED: PlacedMotif[] = ["chest_roundel", "back_roundel", "hem_border", "sleeve_bands"];
const TINY_JPEG = `data:image/jpeg;base64,${"A".repeat(400)}`;
const choicesOf = (field: string) => PHOTO_PARTS.find((part) => part.field === field)?.choices.map(({ value }) => value) ?? [];
const paramsOf = (href: string) => Object.fromEntries(new URL(href, "http://x").searchParams);

describe("ornaments placed on a garment, read from a photo (D-79)", () => {
  it("puts each in the print plan in the colour measured where it lies, and reads it back as the same answer", () => {
    for (const placed of PLACED) {
      const spec = withPlacedMotif(DEFAULT_SPEC, placed, "#d4a017");
      expect(placedMotifOf(spec.prints)).toBe(placed);
      expect(JSON.stringify(spec.prints)).toContain("#d4a017");
    }
    expect(withPlacedMotif(DEFAULT_SPEC, "none", "#d4a017")).toBe(DEFAULT_SPEC);
    expect(withPlacedMotif(DEFAULT_SPEC, undefined, null)).toBe(DEFAULT_SPEC);
    expect(withPlacedMotif(DEFAULT_SPEC, "chest_roundel", null).prints?.motif).toEqual({ khee: "roundel", at: "centreFront", widthCm: 14 });
  });

  it("travels in the studio link and opens with the garment", () => {
    for (const placed of PLACED) {
      const spec = withPlacedMotif(DEFAULT_SPEC, placed, "#d4a017"), opened = readSpecParams(paramsOf(studioSpecHref(spec)));
      expect(placedMotifOf(opened?.prints)).toBe(placed);
    }
    expect(readSpecParams({ ...paramsOf(studioSpecHref(DEFAULT_SPEC)), ornaments: "{not json" })?.prints).toBeUndefined();
  });

  it("a roundel on the chest sits on the front's centre line, one on the back on the back's", () => {
    const tee = draftPattern(DEFAULT_SPEC);
    expect(motifPlacement(tee, withPlacedMotif(DEFAULT_SPEC, "chest_roundel", null).prints)?.piece).toMatch(/front/i);
    expect(motifPlacement(tee, withPlacedMotif(DEFAULT_SPEC, "back_roundel", null).prints)?.piece).toMatch(/back/i);
  });

  it("a badge cut from the photo lies on the left chest, 9 cm off the centre line, on the piece's own side", () => {
    const tee = draftPattern(DEFAULT_SPEC), centred = badgePlacement(tee, { src: TINY_JPEG, at: "centreFront", widthCm: 8 });
    const left = badgePlacement(tee, { src: TINY_JPEG, at: "leftChest", widthCm: 8 });
    expect(centred && left).toBeTruthy();
    expect(Math.abs((left?.x ?? 0) - (centred?.x ?? 0))).toBeCloseTo(9, 5);
    const piece = tee.pieces.find(({ id }) => id === left?.piece)!;
    expect(left!.x).toBeGreaterThan(piece.bounds.minX);
    expect(left!.x).toBeLessThan(piece.bounds.maxX);
  });

  it("picking another on the review card replaces the roundel, border or bands, and keeps a badge unless none is picked", () => {
    const badge = { src: TINY_JPEG, at: "leftChest" as const, widthCm: 8 };
    const withBadge = { ...DEFAULT_SPEC, prints: { badge, border: { khee: "alkhan" as const, depthCm: 7, hex: "#aa0000" } } };
    const chosen = withChosenMotif(withBadge, "chest_roundel");
    expect(chosen.prints).toMatchObject({ badge, motif: { khee: "roundel", hex: "#aa0000" } });
    expect(chosen.prints?.border).toBeUndefined();
    expect(withChosenMotif(withBadge, "none").prints).toEqual({});
    expect(reviewChoices("motif", "deel", "none")).toEqual(["none", ...PLACED]);
    expect(reviewChoices("motif", "deel", "badge")?.[0]).toBe("badge");
  });

  it("a design keeps a small picture cut from the photo, and drops one that is too big or not a picture", () => {
    const tile = { src: TINY_JPEG, widthCm: 12 };
    expect(printPlanSchema.parse({ photoTile: tile, badge: { src: TINY_JPEG, at: "leftChest", widthCm: 8 } })).toMatchObject({ photoTile: tile });
    expect(printPlanSchema.parse({ photoTile: { src: `data:image/jpeg;base64,${"A".repeat(PHOTO_CROP.mostChars)}`, widthCm: 12 } }).photoTile).toBeUndefined();
    expect(printPlanSchema.parse({ photoTile: { src: "https://example.com/a.jpg", widthCm: 12 } }).photoTile).toBeUndefined();
    expect(printPlanSchema.parse({ sleeveBands: { khee: "roundel", depthCm: 5 } }).sleeveBands).toEqual({ khee: "roundel", depthCm: 5 });
  });
});

describe("the reader's prompt for prints and placed ornaments (D-79)", () => {
  it("offers every new choice, each told from its neighbours, and a reader that leaves placedMotif out still reads", () => {
    for (const value of ["floral", "paisley", "roundel", "cloud", "photo"]) expect(TEE_PHOTO_PROMPT).toContain(`"${value}"`);
    expect(EXTRAS_PHOTO_PROMPT).toContain("- placedMotif:");
    expect(`${TEE_PHOTO_PROMPT}${EXTRAS_PHOTO_PROMPT}`).toMatch(/dragon roundels/);
    const base = teePhotoReadingSchema.parse(JSON.parse(JSON.stringify(SAMPLE)));
    expect(base.placedMotif).toBeUndefined();
    expect(teePhotoReadingSchema.parse({ ...SAMPLE, placedMotif: { value: "badge", confidence: "high", source: "detected" } }).placedMotif?.value).toBe("badge");
    expect(teePhotoReadingSchema.parse({ ...SAMPLE, placedMotif: { value: "dragon", confidence: "high", source: "detected" } }).placedMotif).toBeUndefined();
  });

  it("can name what each of the 71 reference photos shows (evals/labels/print-labels.txt), and names most figured ones apart from geometric хээ", () => {
    const rows = readFileSync("evals/labels/print-labels.txt", "utf8").split("\n").filter((line) => line && !line.startsWith("#")).map((line) => line.split(" "));
    expect(rows).toHaveLength(71);
    const prints = new Set(choicesOf("print")), placed = new Set(choicesOf("placedMotif"));
    for (const [, , print, motif] of rows) {
      for (const value of print.split("|")) expect(prints.has(value), value).toBe(true);
      for (const value of motif.split("|")) expect(placed.has(value), value).toBe(true);
    }
    // Before D-79 every figured photo (florals, roundels, clouds, dragons) could only be read as "meander" or "brocade".
    const figured = rows.filter(([, , print]) => /floral|paisley|roundel|cloud|photo/.test(print));
    expect(figured.length).toBeGreaterThanOrEqual(8);
    expect(rows.filter(([, , , motif]) => motif !== "none").length).toBeGreaterThanOrEqual(10);
  });
});

const seen = (value: string) => ({ value, confidence: "high", source: "detected" });
const SAMPLE = {
  garment: "deel", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("long"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("long"), fabric: seen("satin"), hemShape: seen("straight"),
  beltWidth: seen("wide"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"),
  clothWeight: seen("medium"), clothDrape: seen("fluid"), clothSheen: seen("glossy"), clothStretch: seen("none"), clothSurface: seen("smooth"), print: seen("roundel"),
  garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
};
