/**
 * The topstitch tool's limits and the style a new topstitch starts with (G3). Lengths: inset and gap in cm, stitch length and
 * thread thickness in mm. Defaults: a jeans-style single row 6 mm in, 3 mm stitches in a 0.5 mm gold thread.
 */
export const TOPSTITCH = {
  /** At most this many topstitches on one garment. */
  most: 200,
  inset: { min: 0.1, max: 5, step: 0.1 },
  gap: { min: 0.2, max: 2, step: 0.1 },
  stitchLength: { min: 1, max: 8, step: 0.5 },
  thickness: { min: 0.2, max: 2, step: 0.1 },
  defaults: { rows: 1, inset: 0.6, gap: 0.6, stitchLength: 3, thickness: 0.5, colour: "#d9a441" },
} as const;
