import type { PieceDraft } from "@/types/pattern";
import { facingAlong } from "./facingAlong";

/** Facing widths (cm). TODO(pattern-maker): ours, the usual 4–5 cm of a faced vest. */
const NECK_CM = 4.5;
const FRONT_CM = 5;
const ARMHOLE_CM = 4;

/**
 * The хантааз's facings (өнгөлгөө, D-98), cut from the main pieces' own edges, so each matches the edge it is sewn to:
 * - the back neck, on the fold,
 * - the outer front's neck and энгэр, from the left neck point round the corner to the right side seam,
 * - the inner front's neck and centre front, down to the hem,
 * - the armholes, back and front, a pair each.
 */
export function vestFacings(back: PieceDraft, outer: PieceDraft, inner: PieceDraft): PieceDraft[] {
  return [
    facingAlong("vestBackNeckFacing", back, ["neck"], NECK_CM, "fold", true),
    facingAlong("vestOuterFacing", outer, ["engerCurve", "engerButton", "engerTop", "neckLeft"], FRONT_CM, "single"),
    facingAlong("vestInnerFacing", inner, ["neckRight", "centre"], FRONT_CM, "single"),
    facingAlong("vestBackArmholeFacing", back, ["armhole"], ARMHOLE_CM, "pair"),
    facingAlong("vestFrontArmholeFacing", outer, ["armholeLeft"], ARMHOLE_CM, "pair"),
  ];
}
