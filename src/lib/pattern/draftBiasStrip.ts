import type { PieceDraft, PieceId } from "@/types/pattern";

/**
 * A strip cut on the bias (45° to the grain), `length` long and `width` wide, cm: an edging that bends round curves. Its width is
 * the whole cut width, allowances included, so it is finished with none added.
 */
export function draftBiasStrip(id: PieceId, length: number, width: number): PieceDraft {
  const grain = Math.min(width * 0.8, length / 4);
  return {
    id,
    cut: "single",
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: length, y: 0 } },
      { kind: "line", to: { x: length, y: width } },
      { kind: "line", to: { x: 0, y: width } },
      { kind: "line", to: { x: 0, y: 0 } },
    ],
    notches: [0.25, 0.5, 0.75].map((share) => ({ at: { x: length * share, y: 0 }, angle: 0, count: 1 as const })),
    grainline: { from: { x: length * 0.1, y: width * 0.9 }, to: { x: length * 0.1 + grain, y: width * 0.9 - grain } },
    labelAt: { x: length * 0.55, y: width * 0.6 },
    dimensions: [{ from: { x: 0, y: width }, to: { x: length, y: width }, kind: "bandLength", value: length, offset: -1.5 }],
  };
}
