import type { GarmentDesign } from "@/types/garment";
import type { LiveStage } from "@/types/live";
import type { CutGarment } from "./cutGarment";

/** A garment's own assembly steps (`design.sewing`) as the page draws them: each step's edges as streamed (loose) point indices. */
export function liveStagesOf(design: GarmentDesign, cut: CutGarment): LiveStage[] | undefined {
  return design.sewing?.map(({ lines = [] }) => ({
    lines: lines.flatMap(([key, edge]) => {
      const k = design.pieces.findIndex((piece) => piece.key === key);
      const points = k < 0 ? undefined : cut.edges[k][edge];
      return points ? [points.map((local) => cut.first[k] + local)] : [];
    }),
  }));
}
