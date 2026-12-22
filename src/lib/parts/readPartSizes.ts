/**
 * What a photo reader's words for a sewn-on part come to: depth in cm by where it is sewn (each tier's own), gather and flare as ratios,
 * and a patch's side in cm. Our own numbers, everyday sizes. TODO(pattern-maker)
 */
export const READ_PART_SIZES = {
  depth: {
    neckline: { narrow: 4, medium: 9, deep: 18 }, armhole: { narrow: 4, medium: 8, deep: 12 }, sleeveHem: { narrow: 4, medium: 10, deep: 20 },
    waist: { narrow: 8, medium: 15, deep: 25 }, hem: { narrow: 5, medium: 13, deep: 25 },
  },
  patch: { narrow: 8, medium: 13, deep: 20 },
  gather: { none: 1, some: 1.4, full: 2 },
  flare: { none: 1, some: 1.4, full: 2 },
  tiers: { one: 1, two: 2, three: 3, four: 4 },
  /** D-71: how much of a binding shows (cm), and how many knot buttons, by the same words. */
  binding: { narrow: 0.5, medium: 1, deep: 2 },
  knots: { narrow: 3, medium: 5, deep: 7 },
} as const;
