import type { PieceDraft, PieceId } from "@/types/pattern";

/**
 * A straight strip folded in half lengthwise (a band or a sash): `length` long, twice `finishedWidth` wide, with the fold
 * drawn as a guide. `isGrainAcross`: the grain runs across it (a stretchy band), otherwise along it (a woven sash).
 */
export function draftStrip(id: PieceId, length: number, finishedWidth: number, isGrainAcross: boolean): PieceDraft {
  const height = finishedWidth * 2;
  const grain = isGrainAcross
    ? { from: { x: length * 0.92, y: 0.6 }, to: { x: length * 0.92, y: height - 0.6 } }
    : { from: { x: length * 0.1, y: finishedWidth / 2 }, to: { x: length * 0.4, y: finishedWidth / 2 } };
  return {
    id,
    cut: "single",
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: length, y: 0 } },
      { kind: "line", to: { x: length, y: height } },
      { kind: "line", to: { x: 0, y: height } },
      { kind: "line", to: { x: 0, y: 0 } },
    ],
    notches: [0.25, 0.5, 0.75].map((share) => ({ at: { x: length * share, y: 0 }, angle: 0, count: 1 as const })),
    guides: [{ from: { x: 0, y: finishedWidth }, to: { x: length, y: finishedWidth } }],
    grainline: grain,
    labelAt: { x: length * 0.55, y: finishedWidth - 0.6 },
    dimensions: [
      { from: { x: 0, y: height }, to: { x: length, y: height }, kind: "bandLength", value: length, offset: -2 },
      { from: { x: length, y: 0 }, to: { x: length, y: height }, kind: "bandWidth", value: height, offset: 2.2 },
    ],
  };
}
