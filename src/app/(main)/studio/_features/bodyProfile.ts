import { BODY_FRONT_SHARE, BODY_PROPORTION, FIGURE, VIEWER } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { Figure, TorsoProfile } from "@/types/garment3d";
import type { Measurements } from "@/types/pattern";
import { crossSectionGirth } from "./crossSectionGirth";
import { ellipseFromGirth } from "./ellipseFromGirth";
import { figureRelief } from "./figureRelief";
import { shoulderRound } from "./shoulderRound";

const CLEARANCE = 0.006;
/** Height (m) of the form's neck above the neck point, below its wooden cap. */
const NECK_COLUMN = 0.075;
/** The original form: a male figure on a stand. */
const DRESS_FORM: Figure = { kind: "form", gender: "male" };
/** Most passes that rescale the chest until the girth over the relief matches the measurement, and how close (m) is done. */
const GIRTH_FITS = 20;
const GIRTH_TOLERANCE = 0.0005;
/**
 * How far (m) the upper chest stands in front of the neck at shoulder height: the sternal notch and collarbones, a
 * finger's width ahead of the throat. A front neckline drafted 7–9 cm deep rests there; a boxy upper chest as deep as the
 * bust left it nothing to sit on, so the band's ring slid up onto the neck column like a mock neck.
 */
const NOTCH_AHEAD = 0.015;

/**
 * Mannequin torso from body measurements and the chosen figure only (never from the chosen fit), so changing
 * Slim / Regular / Oversized changes the garment and not the mannequin. Uses the no-ease block for natural shoulder,
 * armpit and waist heights. A dress form extends to `bottomY` (below the hem); an anatomical body ends at the crotch,
 * where its legs begin, and its neck runs up to the head. The female figure is sized so the girth over the bust (as a
 * tape takes it) is the chest measurement.
 */
export function bodyProfile(measurements: Measurements, bottomY: number, figure: Figure = DRESS_FORM): TorsoProfile {
  const shape = FIGURE[figure.gender];
  const natural = calcBodiceBlock({ measurements, style: { fit: "slim", neckline: "crew", seamAllowance: 1 } });
  const neckY = VIEWER.neckY;
  const chest = { ...ellipseFromGirth(measurements.chest, CLEARANCE), front: shape.chestFront };
  const shoulderRun = Math.sqrt(natural.shoulderLength ** 2 - natural.shoulderDrop ** 2);
  const armpitY = neckY - natural.armholeDepth / 100;
  const neck = { a: (natural.neckWidth / 100) * 0.76 * shape.neck, b: (natural.neckWidth / 100) * 0.72 * shape.neck };
  // Shoulder level: the back keeps the shoulder blades' depth, the front recedes to the collarbones just ahead of the neck.
  const shoulderBack = (chest.b * 0.9 - 0.002) * (2 - BODY_FRONT_SHARE.shoulder);
  const shoulderFront = neck.b + NOTCH_AHEAD;
  const shoulderB = (shoulderBack + shoulderFront) / 2;
  const waistY = armpitY - (measurements.chest * 0.2) / 100;

  const profile: TorsoProfile = {
    hemY: figure.kind === "body" ? neckY * BODY_PROPORTION.crotch + 0.03 : Math.min(bottomY, waistY - 0.12),
    waistY,
    armpitY,
    shoulderY: neckY - natural.shoulderDrop / 100,
    neckY,
    hem: { ...ellipseFromGirth(measurements.hip, CLEARANCE), front: BODY_FRONT_SHARE.hem },
    waist: { ...ellipseFromGirth(measurements.waist, CLEARANCE), front: BODY_FRONT_SHARE.waist },
    chest,
    shoulder: { a: ((natural.neckWidth + shoulderRun) / 100 - 0.014) * shape.shoulderWidth, b: shoulderB, front: shoulderFront / shoulderB },
    // Form neck scales with the body so the collar never cuts into it on small sizes.
    neck,
    shoulderRound: shoulderRound(neckY - natural.shoulderDrop / 100, armpitY),
    neckTopY: neckY + (figure.kind === "body" ? BODY_PROPORTION.neck : NECK_COLUMN),
  };
  const relief = figureRelief(profile, figure, measurements.chest);
  if (!relief.length) return profile;
  // The chest measurement is the girth over the bust: with the relief set on the plain chest, shrink the chest under it
  // until the girth at the bust's fullest point equals the plain chest's.
  const bustY = profile.armpitY - shape.bustDrop;
  const girth = crossSectionGirth(profile, profile.armpitY);
  profile.relief = relief;
  for (let pass = 0; pass < GIRTH_FITS; pass++) {
    const measured = crossSectionGirth(profile, bustY);
    if (Math.abs(measured - girth) < GIRTH_TOLERANCE) break;
    const scale = girth / measured;
    profile.chest = { ...profile.chest, a: profile.chest.a * scale, b: profile.chest.b * scale };
  }
  return profile;
}
