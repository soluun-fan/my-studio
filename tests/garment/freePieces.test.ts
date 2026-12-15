import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { freeGarmentPieces } from "@/lib/garment/freeGarmentPieces";
import { settleGarment } from "@/lib/garment/settleGarment";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { FreePiece } from "@/types/freePiece";
import type { DrapeRequest } from "@/types/drape";

/** A 30 × 40 cm rectangle drawn by hand. */
const RECTANGLE: FreePiece = {
  id: "free-1", start: { x: 0, y: 0 }, cut: "single", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: 30, y: 0 } }, { kind: "line", to: { x: 30, y: 40 } }, { kind: "line", to: { x: 0, y: 40 } }, { kind: "line", to: { x: 0, y: 0 } }],
};
const extent = (points: { x: number; y: number }[]) => ({
  width: Math.max(...points.map(({ x }) => x)) - Math.min(...points.map(({ x }) => x)),
  height: Math.max(...points.map(({ y }) => y)) - Math.min(...points.map(({ y }) => y)),
});

describe("pieces drawn by hand become cut pieces", () => {
  it("each outline segment is an edge of its own, in metres, closed round the piece", () => {
    const [piece] = freeGarmentPieces([RECTANGLE]);
    expect(piece).toMatchObject({ key: "free-1", pieceId: "free-1", finish: "fabric" });
    expect(piece.edges.map((edge) => edge.name)).toEqual(["s1", "s2", "s3", "s4"]);
    expect(extent(piece.edges.flatMap((edge) => edge.points))).toEqual({ width: 0.3, height: 0.4 });
    expect(piece.lines.map((line) => line.isCut)).toEqual([false, true]);
    expect(isFreePieceId(piece.pieceId)).toBe(true);
    expect(isFreePieceId("front")).toBe(false);
  });

  it("a pair is cut twice, the second mirrored", () => {
    const pieces = freeGarmentPieces([{ ...RECTANGLE, cut: "pair" }]);
    expect(pieces.map((piece) => [piece.key, piece.pieceId])).toEqual([["free-1", "free-1"], ["free-1-pair", "free-1"]]);
    const xs = (k: number) => pieces[k].edges[0].points.map(({ x }) => x);
    expect(xs(1)).toEqual(xs(0).map((x) => -x));
  });

  it("the grain line runs down the piece the solver cuts: a piece on the cross grain is turned", () => {
    const [crosswise] = freeGarmentPieces([{ ...RECTANGLE, grainAngle: 90 }]);
    const { width, height } = extent(crosswise.edges.flatMap((edge) => edge.points));
    expect(width).toBeCloseTo(0.4, 6);
    expect(height).toBeCloseTo(0.3, 6);
  });

  it("several pieces lie side by side in front of the body, one layer out, none overlapping", () => {
    const pieces = freeGarmentPieces([RECTANGLE, { ...RECTANGLE, id: "free-2", cut: "pair" }]);
    const spans = pieces.map(({ edges, placement: { at } }) => {
      const xs = edges.flatMap((edge) => edge.points).map(({ x }) => x - at.x);
      return [Math.min(...xs), Math.max(...xs)];
    });
    for (let k = 1; k < spans.length; k++) expect(spans[k][0]).toBeGreaterThan(spans[k - 1][1]);
    expect(spans[0][0] + spans.at(-1)![1]).toBeCloseTo(0, 6);
    for (const { placement } of pieces) expect(placement).toMatchObject({ round: "trunk", turn: 0, layer: 1 });
  });
});

describe("a piece drawn by hand is simulated with the garment", () => {
  it("is cut, laid out and draped like a drafted piece; unsewn, it falls while the tee stays on", () => {
    const request: DrapeRequest = {
      spec: { ...DEFAULT_SPEC, freePieces: [RECTANGLE] }, fabric: "jersey",
      mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" },
    };
    const { design, cut, arranged, positions } = settleGarment(request);
    const parts = drapedParts(design, cut, positions);
    expect(parts.map((part) => part.key)).toEqual(design.pieces.map((piece) => piece.key));
    const k = design.pieces.findIndex((piece) => piece.key === "free-1");
    const free = parts[k];
    expect(free.pieceId).toBe("free-1");
    expect(free.position.every(Number.isFinite)).toBe(true);
    const heightOf = (values: ArrayLike<number>, from: number, count: number) => {
      let sum = 0;
      for (let i = 0; i < count; i++) sum += values[(from + i) * 3 + 1];
      return sum / count;
    };
    const count = cut.panels[k].points.length;
    // Nothing holds it: it has dropped well below where it was laid, at the neck.
    expect(heightOf(free.position, 0, count)).toBeLessThan(heightOf(arranged, cut.first[k], count) - 0.1);
    const front = parts.find((part) => part.key === "front")!;
    expect(front.position.every(Number.isFinite)).toBe(true);
    expect(Math.max(...front.position.filter((_, i) => i % 3 === 1))).toBeGreaterThan(1.3);
  }, 180000);
});

describe("a piece drawn by hand in the live cloth", () => {
  it("is one of its parts and comes to rest with the sewn tee", () => {
    const spec = { ...DEFAULT_SPEC, freePieces: [RECTANGLE] };
    const wearer = wearerOf(spec, { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" });
    const body = meshOfMannequin(buildMannequin(wearer));
    const cloth = new LiveCloth({ spec, fabric: "jersey", wearer, body, relaxed: body });
    expect(cloth.parts.map((part) => part.pieceId)).toContain("free-1");
    for (let step = 0; step < 360 * 8 && cloth.phase !== "still"; step++) cloth.step();
    const { positions } = cloth.frame();
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
  }, 120000);
});
