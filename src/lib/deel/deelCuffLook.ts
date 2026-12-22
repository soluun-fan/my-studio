/**
 * How a deel's cuffs are drawn on the 3D sleeve ends (display only, never draped, D-77). The цомбон (hoof) cuff of DT11 p.99 (D-66):
 * it stands past the sleeve end, `hoofPeakM` over the back of the hand (the drafted peak, 13 cm, less its 1 cm seam) falling to
 * `hoofBaseM` on the palm side, rounded as `hoofPower` (higher: a narrower tongue), flaring out by `hoofFlare` of its length.
 * A contrast cuff turned back shows its thickness as a rim `rimOutM` out from the cloth (Uran's own: TODO(pattern-maker)).
 */
export const DEEL_CUFF_LOOK = { hoofPeakM: 0.12, hoofBaseM: 0.012, hoofPower: 2.2, hoofFlare: 0.18, liftM: 0.0015, rimOutM: 0.006, rimDownM: 0.002 } as const;
