import { FIT_EASE, WAISTBAND_FINISHED_CM } from "@/lib/constants";
import type { LegShape } from "@/types/legShape";
import type { Fit, GarmentSpec } from "@/types/pattern";

/** Leg opening width at the hem as a share of the hip. */
const LEG_HEM_RATIO: Record<Fit, number> = { slim: 0.23, regular: 0.26, oversized: 0.32 };
/**
 * A leg shape's hem width against the drafted one (D-56): wide-leg flares well past the hip, tapered closes in on the ankle.
 * TODO(pattern-maker): our choice, no drafting source.
 */
const LEG_SHAPE_SCALE: Record<LegShape, number> = { straight: 1, wide: 1.6, tapered: 0.75, flared: 1 };
/** A flared leg (D-80), ALD p.108 ref. 7 (hipster jeans): shaped in 0.5 at the knee each side, straight on 5 below, 4 flare each side at the hem. */
const FLARE = { kneeIn: 0.5, below: 5, hem: 4 } as const;
/** The narrowest half leg opening (cm): 30 cm round, the least a foot passes through in a knit. */
const LEAST_LEG_HEM_CM = 15;

export type PantsBlock = {
  /** Leg width at the hip line, front and back (cm). */
  frontWidth: number;
  backWidth: number;
  /** How far the crotch point sits past the centre line, front and back. */
  frontExtension: number;
  backExtension: number;
  /** Waist edge to crotch point (cm). */
  rise: number;
  length: number;
  legHem: number;
  /** A flared leg's knee shaping and hem flare (cm), on top of the straight leg's `legHem`; absent on every other leg. */
  flare?: typeof FLARE;
};

/** Core drafting numbers (cm) for one leg of elastic-waist knit trousers (the waistband is a separate piece). */
export function calcPantsBlock({ measurements: m, style }: GarmentSpec): PantsBlock {
  const hipQuarter = (m.hip + FIT_EASE[style.fit] / 2) / 4;
  const length = Math.max(m.length - WAISTBAND_FINISHED_CM, 30);
  return {
    frontWidth: hipQuarter - 1,
    backWidth: hipQuarter + 1,
    frontExtension: m.hip / 20,
    backExtension: m.hip / 10,
    rise: Math.min(m.hip * 0.27 - 3, length * 0.6),
    length,
    legHem: legHemOf(m.hip * LEG_HEM_RATIO[style.fit], style.legShape),
    ...(style.legShape === "flared" && { flare: FLARE }),
  };
}

/** The drafted hem width as it always was without a leg shape (so trousers without one drape as before), else scaled by it. */
function legHemOf(drafted: number, shape: LegShape | undefined): number {
  if (!shape || shape === "straight") return drafted;
  return Math.max(drafted * LEG_SHAPE_SCALE[shape], Math.min(drafted, LEAST_LEG_HEM_CM));
}
