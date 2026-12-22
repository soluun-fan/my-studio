/**
 * How far a generated part may be shaped (cm; gather and flare as ratios) and how many a garment may have. Our own bounds, not from a
 * drafting source: `on` is what the draped garment still takes without cloth through cloth, tried edge by edge (tests/parts/partLimitsDrape,
 * 2026-12-21). TODO(pattern-maker)
 */
export const ADDED_PART_LIMITS = {
  most: 8,
  /** The widest any edge allows; `partLimitsOf` gives a part's own. */
  edge: { depth: { min: 2, max: 60 }, gather: { min: 1, max: 3 }, flare: { min: 1, max: 3 } },
  on: {
    /** Deeper or fuller off the shoulders, it is caught between arm and body. */
    neckline: { depth: { min: 2, max: 14 }, gather: { min: 1, max: 1.3 }, flare: { min: 1, max: 3 } },
    /** A flutter or cap sleeve on a sleeveless dress (D-67): TODO the drape test's numbers. */
    armhole: { depth: { min: 2, max: 12 }, gather: { min: 1, max: 1.5 }, flare: { min: 1, max: 2 } },
    /** Fuller, gathered and flared at once, its folds tangle between the arm and the body as the arm comes down. */
    sleeveHem: { depth: { min: 2, max: 20 }, gather: { min: 1, max: 1.5 }, flare: { min: 1, max: 1.5 } },
    /** Deeper or fuller, its folds meet the hands and each other. */
    waist: { depth: { min: 2, max: 25 }, gather: { min: 1, max: 1.3 }, flare: { min: 1, max: 2 } },
    hem: { depth: { min: 2, max: 60 }, gather: { min: 1, max: 3 }, flare: { min: 1, max: 3 } },
  },
  patch: { width: { min: 3, max: 40 }, depth: { min: 3, max: 40 } },
  /** D-73: how much of a binding shows on each face (cm), and how many knot buttons go down an opening. */
  binding: { width: { min: 0.5, max: 3 } },
  knots: { count: { min: 1, max: 9 } },
} as const;
