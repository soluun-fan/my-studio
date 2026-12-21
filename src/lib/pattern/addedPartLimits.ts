/**
 * How far a generated part may be shaped (cm; gather and flare as ratios) and how many a garment may have. Our own bounds, from
 * what the cloth solver and a home sewer manage, not from a drafting source. TODO(pattern-maker)
 */
export const ADDED_PART_LIMITS = {
  most: 8,
  edge: { depth: { min: 2, max: 60 }, gather: { min: 1, max: 3 }, flare: { min: 1, max: 3 } },
  patch: { width: { min: 3, max: 40 }, depth: { min: 3, max: 40 } },
} as const;
