import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { drapedParts } from "@/lib/garment/drapedParts";
import { pieceTacks } from "@/lib/garment/pieceTacks";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { drapedButtons } from "@/lib/trims/drapedButtons";
import { savedButtonsSchema } from "@/lib/trims/savedButtonsSchema";
import { trimTacks } from "@/lib/trims/trimTacks";
import type { Button, Buttonhole } from "@/types/buttons";
import type { Point } from "@/types/pattern";

const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const spec = DEFAULT_SPEC, pattern = draftPattern(spec);
const design = designGarment(spec, pattern, buildMannequin(wearerOf(spec, FORM)));
const cut = cutGarment(design, DRAPE_PARTICLE_DISTANCE);
const hole: Buttonhole = { id: "buttonhole-1", piece: "front", at: { x: 22, y: 26 }, lengthMm: 15, angle: 0 };
const button: Button = { id: "button-1", piece: "sleeve", at: { x: 0, y: 20 }, sizeMm: 12, holes: 4, colour: "#f4f1ea", holeId: "buttonhole-1" };

/** A button at `at` on `pieceId`, drawn on cloth laid out as its own texture place, so 3D (x, y) is (u, v). */
function placed(pieceId: string, at: Point) {
  const parts = drapedParts(design, cut, new Float64Array(0)), piece = pattern.pieces.find(({ id }) => id === pieceId)!;
  const xs = [piece.start, ...piece.outline.map(({ to }) => to)].map(({ x }) => x);
  return parts.filter((part) => part.pieceId === pieceId).map((part) => {
    const count = part.uv.length / 2, position = Array.from({ length: count * 3 }, (_, i) => (i % 3 === 2 ? 0 : part.uv[Math.floor(i / 3) * 2 + (i % 3)]));
    return drapedButtons({ uv: part.uv, position, index: part.index, count }, at, { cut: piece.cut, start: piece.start, xRange: [Math.min(...xs), Math.max(...xs)] });
  });
}

describe("buttons and buttonholes (G1)", () => {
  it("are checked when kept: a bad colour, size or a button naming a missing buttonhole is refused", () => {
    const saved = { kind: "tee", buttons: [button], holes: [hole] };
    expect(savedButtonsSchema.safeParse(saved).success).toBe(true);
    expect(savedButtonsSchema.safeParse({ ...saved, buttons: [{ ...button, colour: "red" }] }).success).toBe(false);
    expect(savedButtonsSchema.safeParse({ ...saved, buttons: [{ ...button, sizeMm: 90 }] }).success).toBe(false);
    expect(savedButtonsSchema.safeParse({ ...saved, holes: [] }).success).toBe(false);
  });

  it("a button on the tee front (cut on the fold) sits on both halves, one on the fold itself; facing the cloth's way", () => {
    const [pair] = placed("front", { x: 5, y: 30 });
    expect(pair).toHaveLength(2);
    expect(pair.map(({ position }) => Math.round(position[0] * 1000))).toEqual([50, -50]);
    for (const { position, normal } of pair) {
      expect(position[1]).toBeCloseTo(-0.3, 6);
      expect(Math.abs(normal[2])).toBeCloseTo(1, 6);
    }
    expect(placed("front", { x: 0.1, y: 30 })[0]).toHaveLength(1);
  });

  it("a button on a sleeve sits on each sleeve once; off the piece it is nowhere", () => {
    const sleeves = placed("sleeve", { x: 0, y: 20 });
    expect(sleeves).toHaveLength(2);
    for (const each of sleeves) expect(each).toHaveLength(1);
    expect(placed("front", { x: 400, y: 30 }).flat()).toHaveLength(0);
  });

  it("a buttoned button is held to its buttonhole as D8's tacks hold (the same chain); an unbuttoned one holds nothing", () => {
    const count = Math.max(...cut.panels.flatMap(({ particleOf }) => [...particleOf])) + 1, positions = new Float64Array(count * 3);
    expect(trimTacks(design, cut, positions, { buttons: [{ ...button, holeId: undefined }], holes: [hole] })).toBeUndefined();
    const chain = trimTacks(design, cut, positions, { buttons: [button], holes: [hole] })!;
    const tack = { at: button.at, to: { piece: hole.piece, at: hole.at }, strength: 1 };
    expect(chain).toEqual(pieceTacks(design, cut, positions, { sleeve: { tacks: [tack] } }));
    expect(chain.a.length).toBeGreaterThan(0);
    expect(Array.from(chain.strength).every((strength) => strength === 1)).toBe(true);
  });
});
