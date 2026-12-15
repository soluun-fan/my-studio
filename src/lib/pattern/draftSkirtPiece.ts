import type { PieceDraft } from "@/types/pattern";
import type { SkirtBlock } from "./calcSkirtBlock";

/** Half skirt panel (front or back) cut on the fold: centre fold on x = 0, waist edge on y = 0. */
export function draftSkirtPiece(block: SkirtBlock, side: "front" | "back"): PieceDraft {
  const { topQuarter, hipQuarter, hemQuarter, hipDepth, length } = block;
  const hip = { x: hipQuarter, y: hipDepth };
  const hem = { x: hemQuarter, y: length };

  return {
    id: side === "front" ? "skirtFront" : "skirtBack",
    cut: "fold",
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: topQuarter, y: 0 }, edge: "top" },
      { kind: "line", to: hip, edge: "side" },
      { kind: "line", to: hem, edge: "side" },
      { kind: "line", to: { x: 0, y: length }, isHem: true },
      { kind: "line", to: { x: 0, y: 0 }, onFold: true },
    ],
    notches: [{ at: hip, angle: Math.atan2(hem.y - hip.y, hem.x - hip.x), count: side === "front" ? 1 : 2 }],
    grainline: { from: { x: hipQuarter * 0.5, y: 6 }, to: { x: hipQuarter * 0.5, y: length - 8 } },
    labelAt: { x: hipQuarter * 0.3, y: length * 0.4 },
    dimensions: [
      { from: { x: 0, y: hipDepth }, to: hip, kind: "quarterHip", value: hipQuarter, offset: 0 },
      { from: { x: 0, y: 0 }, to: { x: 0, y: length }, kind: "length", value: length, offset: -3 },
    ],
  };
}
