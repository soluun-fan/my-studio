import type { CutGarment } from "@/lib/garment/cutGarment";
import { distanceToTriangle } from "@/lib/mannequin/distanceToTriangle";
import type { GarmentDesign } from "@/types/garment";
import type { Surface } from "@/types/mannequin";

/**
 * How far the neckband's folded top edge stands off the mannequin (m), point by point round the neck: a band that
 * stands up hugs the neck; one that flops outward lies on the shoulders, centimetres away from it.
 */
export function neckbandStandoff(design: GarmentDesign, cut: CutGarment, positions: Float64Array, surface: Surface): number[] {
  const k = design.pieces.findIndex((piece) => piece.pieceId === "neckband");
  if (k < 0) return [];
  const { positions: body, triangles } = surface;
  return cut.edges[k].top.map((local) => {
    const v = cut.panels[k].particleOf[local] * 3;
    let nearest = Infinity;
    for (let t = 0; t < triangles.length; t += 3) {
      nearest = Math.min(nearest, distanceToTriangle(body, triangles[t], triangles[t + 1], triangles[t + 2], positions[v], positions[v + 1], positions[v + 2]));
    }
    return nearest;
  });
}
