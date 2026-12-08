import type { GarmentPiece } from "@/types/garment";

/** A separate strip of real cloth; only sewing its long edge onto the band creates the fullness. */
export function ruffleStrip(length: number, depth: number, y: number): GarmentPiece {
  const points = [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: length, y: depth }, { x: 0, y: depth }];
  return {
    key: "ruffle", pieceId: "front", finish: "fabric", hems: ["hem"],
    placement: { round: "ring", turn: -Math.PI / 2, at: { x: 0, y: 0 }, y, across: 1 },
    edges: [
      { name: "top", points: [points[0], points[1]] },
      { name: "end", points: [points[1], points[2]] },
      { name: "hem", points: [points[2], points[3]] },
      { name: "start", points: [points[0], points[3]], isBackwards: true },
    ],
    lines: [{ points: [...points, points[0]], isCut: false }],
  };
}
