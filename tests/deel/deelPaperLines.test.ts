import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { patternDxf } from "@/lib/dxf/patternDxf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";

// Seamstress review 2026-12-23: the studio's deel paper had lost the collar's shoulder notch that `deelCollarPiece` draws; every knot cross was captioned "fold line"; the DXF had no guides.
const deel = draftPattern(applyGarmentKind(DEFAULT_SPEC, "deel"));
const piece = (id: string) => deel.pieces.find((candidate) => candidate.id === id)!;

describe("the deel's paper", () => {
  it("marks the knot places as buttons, beside the энгэр and back neck (D-92)", () => {
    const marks = new Set(piece("deelBody").guides!.map(({ mark }) => mark));
    expect([...marks]).toEqual(["button"]);
    expect(piece("deelBody").marks!.map(({ label }) => label).sort()).toEqual(["backNeck", "enger"]);
    expect(piece("deelCollar").guides!.every(({ mark }) => mark === "button")).toBe(true);
  });

  it("notches the collar where it meets the shoulder fold, on its base, pointing out of the cloth", () => {
    const [notch] = piece("deelCollar").notches;
    expect(notch.count).toBe(1);
    expect(notch.at.y).toBeCloseTo(0, 6);
    expect(Math.abs(Math.cos(notch.angle))).toBeCloseTo(1, 6);
  });

  it("carries every guide into the DXF as internal lines (layer 8)", () => {
    const guides = deel.pieces.reduce((sum, { guides: lines }) => sum + (lines?.length ?? 0), 0);
    expect(patternDxf(deel, "deel").match(/0\nLINE\n8\n8\n/g)).toHaveLength(guides);
    expect(patternDxf(deel, "deel").match(/0\nPOLYLINE\n8\n8\n/g)).toHaveLength(3); // энгэр, back neck, the collar's knot join (D-97)
  });
});
