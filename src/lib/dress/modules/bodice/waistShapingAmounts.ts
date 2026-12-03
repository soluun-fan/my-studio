import { cm } from "@/lib/dress/geometry/cm";
import type { DressDesign } from "@/types/dressPattern";

export type WaistShaping = { backDart: number; backSide: number; frontSide: number; frontDart: number };

/** ALD p.29 classic split of the total (back dart · back side · front side · front dart), 3.5/1.5/2.5/4.5 of 12. */
const CLASSIC = { backDart: 3.5 / 12, backSide: 1.5 / 12, frontSide: 2.5 / 12, frontDart: 4.5 / 12 };
/** ALD p.28 sleeveless split, 2.5/1/2/3.5 of 9. */
const SLEEVELESS = { backDart: 2.5 / 9, backSide: 1 / 9, frontSide: 2 / 9, frontDart: 3.5 / 9 };

/**
 * Waist shaping per half bodice, in mm (bodice-block.md §3, sleeve.md §4 step 6).
 * `halfWidth` is the block's CB→CF width at the waist; `waist` the body waist.
 */
export function waistShapingAmounts(
  fit: DressDesign["fit"],
  sleeveless: boolean,
  halfWidth: number,
  waist: number,
  matchMeasuredWaist = false,
): WaistShaping {
  // Never tighter than the fitted target waist/2 + 3 cm (6 cm total ease, ALD p.29).
  const classicTotal = halfWidth - (waist / 2 + cm(3));

  if (fit !== "fitted") {
    // DECISION(D-6) TODO(pattern-maker): waist-seam dress on the easy block = side seams only (ALD p.30 step 1).
    const total = Math.min(fit === "semi_fitted" ? cm(9) : cm(4), Math.max(classicTotal, 0));
    return { backDart: 0, backSide: total / 2, frontSide: total / 2, frontDart: 0 };
  }
  if (classicTotal <= 0) {
    // Waist at or above the block width: no darts, the side seams take the (negative) difference.
    return { backDart: 0, backSide: classicTotal / 2, frontSide: classicTotal / 2, frontDart: 0 };
  }

  // D-22 supersedes D-12: keep the measurement target; p.28 supplies proportions, not a 25% loss of shaping.
  // TODO(pattern-maker): verify the finished curved waist and balance in a toile.
  const total = sleeveless && !matchMeasuredWaist ? (classicTotal * 9) / 12 : classicTotal;
  const split = sleeveless ? SLEEVELESS : CLASSIC;
  const shaping = {
    backDart: total * split.backDart,
    backSide: total * split.backSide,
    frontSide: total * split.frontSide,
    frontDart: total * split.frontDart,
  };

  // ALD p.29 engine rule (TODO(pattern-maker)): cap the darts, push the excess into the side seams.
  const backExcess = Math.max(0, shaping.backDart - cm(4.5));
  const frontExcess = Math.max(0, shaping.frontDart - cm(6));
  const excess = backExcess + frontExcess;
  const sideShare = shaping.backSide / (shaping.backSide + shaping.frontSide);
  return {
    backDart: shaping.backDart - backExcess,
    frontDart: shaping.frontDart - frontExcess,
    backSide: shaping.backSide + excess * sideShare,
    frontSide: shaping.frontSide + excess * (1 - sideShare),
  };
}
