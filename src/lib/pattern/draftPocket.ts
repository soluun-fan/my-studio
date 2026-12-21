import type { PieceDraft } from "@/types/pattern";
import { chestPocketAt } from "./chestPocketAt";

/**
 * The chest patch pocket (D-55), cut once, the size `chestPocketAt` places on the front; its top is the hem (turned down by the hem
 * allowance), its sides and bottom are sewn onto the front.
 */
export function draftPocket(front: Pick<PieceDraft, "dimensions">): PieceDraft {
  const { left, right, top, bottom } = chestPocketAt(front);
  const [width, depth] = [right - left, bottom - top];
  return {
    id: "pocket",
    cut: "single",
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: width, y: 0 }, isHem: true, edge: "top" },
      { kind: "line", to: { x: width, y: depth }, edge: "sewn" },
      { kind: "line", to: { x: 0, y: depth }, edge: "sewn" },
      { kind: "line", to: { x: 0, y: 0 }, edge: "sewn" },
    ],
    notches: [],
    grainline: { from: { x: width / 2, y: depth * 0.25 }, to: { x: width / 2, y: depth * 0.8 } },
    labelAt: { x: width * 0.2, y: depth * 0.5 },
    dimensions: [],
  };
}
