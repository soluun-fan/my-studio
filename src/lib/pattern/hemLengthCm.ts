import { VIEWER, WAISTBAND_FINISHED_CM } from "@/lib/constants";
import { LADDER_RUNGS } from "@/lib/photo/ladderRungs";
import type { FigureLadder } from "@/lib/mannequin/figureLadder";
import type { Fit, GarmentKind } from "@/types/pattern";
import { NECK_HANG_TAKE_UP } from "./neckHangTakeUp";
import type { HemPosition } from "@/types/photo";

/** A floor-length hem stops this far (m) above the floor. */
const FLOOR_CLEARANCE = 0.01;

/**
 * The spec length (cm) that puts a garment's hem where the photo shows it on this figure. Tees and dresses hang from
 * the neck point (`VIEWER.neckY`) and are measured from it. Skirts and trousers are measured from the top of the waistband,
 * which `skirtDesign` centres on the waist (`calcSkirtBlock` cuts the panel `length − WAISTBAND_FINISHED_CM` long), or from
 * `top`, where the photo showed the band's top (eval 2026-12-21: renders' skirts sat 12 cm below the waist, lengths read 12 cm long).
 * With `fit`, a tee or dress gets back what its length loses over the shoulder and bust (`NECK_HANG_TAKE_UP`), so its draped
 * hem, not its pattern's straight drop, lands where the photo shows it.
 */
export function hemLengthCm(kind: GarmentKind, hem: HemPosition, { rungs, waistY, floorY }: FigureLadder, top: HemPosition | null = null, fit?: Fit): number {
  const heightOf = (at: HemPosition) => {
    const next = LADDER_RUNGS[LADDER_RUNGS.indexOf(at.rung) + 1];
    return at.isFloor ? floorY + FLOOR_CLEARANCE : next ? rungs[at.rung] + at.share * (rungs[next] - rungs[at.rung]) : rungs[at.rung];
  };
  const hemY = heightOf(hem), isBottom = kind === "skirt" || kind === "pants";
  // A skirt or trousers measured from where the photo shows its waistband's top (worn low or high), else from the waist.
  const topY = isBottom ? (top ? heightOf(top) : waistY + WAISTBAND_FINISHED_CM / 200) : VIEWER.neckY;
  const takeUp = fit && (kind === "tee" || kind === "dress") ? (NECK_HANG_TAKE_UP[kind]?.[fit] ?? 0) : 0;
  return (topY - hemY) * 100 + takeUp;
}
