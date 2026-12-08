import { WAISTBAND_FINISHED_CM } from "@/lib/constants";
import type { PieceDraft } from "@/types/pattern";

const STRETCH_RATIO = 0.88;

/** Waistband: a rectangle 88% of the edge it joins, twice the finished height (folded in half), notched in quarters. */
export function draftWaistband(edgeLength: number): PieceDraft {
  const length = edgeLength * STRETCH_RATIO;
  const height = WAISTBAND_FINISHED_CM * 2;

  return {
    id: "waistband",
    cut: "single",
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: length, y: 0 } },
      { kind: "line", to: { x: length, y: height } },
      { kind: "line", to: { x: 0, y: height } },
      { kind: "line", to: { x: 0, y: 0 } },
    ],
    notches: [0.25, 0.5, 0.75].map((share) => ({ at: { x: length * share, y: 0 }, angle: 0, count: 1 as const })),
    guides: [{ from: { x: 0, y: WAISTBAND_FINISHED_CM }, to: { x: length, y: WAISTBAND_FINISHED_CM } }],
    grainline: { from: { x: length * 0.92, y: 0.8 }, to: { x: length * 0.92, y: height - 0.8 } },
    labelAt: { x: length * 0.42, y: WAISTBAND_FINISHED_CM - 0.6 },
    dimensions: [
      { from: { x: 0, y: height }, to: { x: length, y: height }, kind: "bandLength", value: length, offset: -2 },
      { from: { x: length, y: 0 }, to: { x: length, y: height }, kind: "bandWidth", value: height, offset: 2.2 },
    ],
  };
}
