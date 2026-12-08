import type { GarmentPiece } from "@/types/garment";

/** A measured rectangular material coupon; all coordinates are metres. */
export function constructionPiece(key: string, width: number, height: number): GarmentPiece {
  const corners = [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }];
  return {
    key, pieceId: "front", finish: "fabric", hems: [], lines: [],
    placement: { round: "trunk", turn: 0, at: { x: width / 2, y: 0 }, y: 1.2, across: 1 },
    edges: [
      { name: "top", points: [corners[0], corners[1]] },
      { name: "right", points: [corners[1], corners[2]] },
      { name: "bottom", points: [corners[3], corners[2]], isBackwards: true },
      { name: "left", points: [corners[0], corners[3]], isBackwards: true },
    ],
  };
}
