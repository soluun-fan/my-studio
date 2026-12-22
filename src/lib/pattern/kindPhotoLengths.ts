/** What the photo reading's short / medium / long mean (cm) for each garment. */
export const KIND_PHOTO_LENGTHS_CM = {
  dress: { short: 85, medium: 105, long: 130 },
  skirt: { short: 42, medium: 60, long: 90 },
  pants: { short: 45, medium: 75, long: 105 },
  // A deel's length from the back neck (deel.md §1); its draft takes 90–160 cm. TODO(pattern-maker): lengths by height.
  // A jacket's from the neck point: to the waist, the hip (the block's own, about 65) and past it. TODO(pattern-maker).
  jacket: { short: 55, medium: 65, long: 80 },
  deel: { short: 100, medium: 120, long: 140 },
  // A хантааз's from the neck point (D-76): to the waist, the hip (the owner's 58) and past it. TODO(pattern-maker).
  vest: { short: 48, medium: 58, long: 68 },
} as const;
