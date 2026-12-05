import { BODY_FRONT_SHARE, VIEWER } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { TorsoProfile } from "@/types/garment3d";
import type { Measurements } from "@/types/pattern";
import { ellipseFromGirth } from "./ellipseFromGirth";
import { shoulderRound } from "./shoulderRound";

const CLEARANCE = 0.006;
/** Height (m) of the form's neck above the neck point, below its wooden cap. */
const NECK_COLUMN = 0.075;
/**
 * How far (m) the upper chest stands in front of the neck at shoulder height: the sternal notch and collarbones, a
 * finger's width ahead of the throat. A front neckline drafted 7–9 cm deep rests there; a boxy upper chest as deep as the
 * bust left it nothing to sit on, so the band's ring slid up onto the neck column like a mock neck.
 */
const NOTCH_AHEAD = 0.015;

/**
 * Dress-form torso from body measurements only (never from the chosen fit), so changing
 * Slim / Regular / Oversized changes the garment and not the mannequin. Uses the no-ease block for
 * natural shoulder, armpit and waist heights; `bottomY` lets the form extend below the hem.
 */
export function bodyProfile(measurements: Measurements, bottomY: number): TorsoProfile {
  const natural = calcBodiceBlock({ measurements, style: { fit: "slim", neckline: "crew", seamAllowance: 1 } });
  const neckY = VIEWER.neckY;
  const chest = { ...ellipseFromGirth(measurements.chest, CLEARANCE), front: BODY_FRONT_SHARE.chest };
  const shoulderRun = Math.sqrt(natural.shoulderLength ** 2 - natural.shoulderDrop ** 2);
  const armpitY = neckY - natural.armholeDepth / 100;
  const neck = { a: (natural.neckWidth / 100) * 0.76, b: (natural.neckWidth / 100) * 0.72 };
  // Shoulder level: the back keeps the shoulder blades' depth, the front recedes to the collarbones just ahead of the neck.
  const shoulderBack = (chest.b * 0.9 - 0.002) * (2 - BODY_FRONT_SHARE.shoulder);
  const shoulderFront = neck.b + NOTCH_AHEAD;
  const shoulderB = (shoulderBack + shoulderFront) / 2;
  const waistY = armpitY - (measurements.chest * 0.2) / 100;

  const profile: TorsoProfile = {
    hemY: Math.min(bottomY, waistY - 0.12),
    waistY,
    armpitY,
    shoulderY: neckY - natural.shoulderDrop / 100,
    neckY,
    hem: { ...ellipseFromGirth(measurements.hip, CLEARANCE), front: BODY_FRONT_SHARE.hem },
    waist: { ...ellipseFromGirth(measurements.waist, CLEARANCE), front: BODY_FRONT_SHARE.waist },
    chest,
    shoulder: { a: (natural.neckWidth + shoulderRun) / 100 - 0.014, b: shoulderB, front: shoulderFront / shoulderB },
    // Form neck scales with the body so the collar never cuts into it on small sizes.
    neck,
    shoulderRound: shoulderRound(neckY - natural.shoulderDrop / 100, armpitY),
    neckTopY: neckY + NECK_COLUMN,
  };
  return profile;
}
