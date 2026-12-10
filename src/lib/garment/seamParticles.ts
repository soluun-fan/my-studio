import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/** 1 for every sewn particle on a real seam; points joined only where one cut piece was divided (`isFold`) stay 0. */
export function seamParticles({ pieces, seams }: GarmentDesign, { panels, edges, sewnCount }: CutGarment): Uint8Array {
  const marked = new Uint8Array(sewnCount);
  for (const seam of seams) {
    if (seam.isFold) continue;
    for (const [key, edge] of [seam.a, seam.b]) {
      const k = pieces.findIndex((piece) => piece.key === key);
      for (const local of edges[k][edge]) marked[panels[k].particleOf[local]] = 1;
    }
  }
  return marked;
}
