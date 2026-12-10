import { VIEWER, WAISTBAND_FINISHED_CM } from "@/lib/constants";
import { LADDER_RUNGS } from "@/lib/photo/ladderRungs";
import type { FigureLadder } from "@/lib/mannequin/figureLadder";
import type { GarmentKind } from "@/types/pattern";
import type { HemPosition } from "@/types/photo";

/** A floor-length hem stops this far (m) above the floor. */
const FLOOR_CLEARANCE = 0.01;

/**
 * The spec length (cm) that puts a garment's hem where the photo shows it on this figure. Tees, dresses and deels hang from
 * the neck point (`VIEWER.neckY`) and are measured from it. Skirts and trousers are measured from the top of the waistband,
 * which `skirtDesign` centres on the waist (`calcSkirtBlock` cuts the panel `length − WAISTBAND_FINISHED_CM` long).
 */
export function hemLengthCm(kind: GarmentKind, hem: HemPosition, { rungs, waistY, floorY }: FigureLadder): number {
  const next = LADDER_RUNGS[LADDER_RUNGS.indexOf(hem.rung) + 1];
  const hemY = hem.isFloor ? floorY + FLOOR_CLEARANCE : next ? rungs[hem.rung] + hem.share * (rungs[next] - rungs[hem.rung]) : rungs[hem.rung];
  const topY = kind === "skirt" || kind === "pants" ? waistY + WAISTBAND_FINISHED_CM / 200 : VIEWER.neckY;
  return (topY - hemY) * 100;
}
