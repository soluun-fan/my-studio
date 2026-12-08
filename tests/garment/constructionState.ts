import { cutGarment } from "@/lib/garment/cutGarment";
import { sewGarment } from "@/lib/garment/sewGarment";
import type { GarmentDesign } from "@/types/garment";

/** Flat test coupons suspended in air before any sewing or folding. */
export function constructionState(design: GarmentDesign, spacing = 0.015) {
  const cut = cutGarment(design, spacing);
  const loose = new Float64Array(cut.looseCount * 3);
  design.pieces.forEach((piece, k) => {
    cut.panels[k].points.forEach((point, local) => {
      loose.set([point.x - piece.placement.at.x, piece.placement.y - point.y, 0], (cut.first[k] + local) * 3);
    });
  });
  const state = sewGarment(design, cut, loose, "poplin", 0.5, () => true);
  state.weight = 0;
  return { cut, state };
}
