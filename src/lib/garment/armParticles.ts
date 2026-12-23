import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/** 1 for each particle (of `count`, welded) of a piece laid round an arm (a sleeve, a cuff), else 0: what an outfit's next garment carries with the arms (D-83). */
export function armParticles(design: GarmentDesign, cut: CutGarment, count: number): Uint8Array {
  const onArm = new Uint8Array(count);
  design.pieces.forEach((piece, k) => {
    if (!piece.placement.round.startsWith("arm")) return;
    for (const particle of cut.panels[k].particleOf) if (particle < count) onArm[particle] = 1;
  });
  return onArm;
}
