/**
 * An uploaded fabric picture (plan F2): kept at most `longEdgePx` on its long edge (enough for a 15 cm repeat at 0.15 mm a pixel, and
 * small enough for browser storage and the project file), at most `maxChars` as a data URL, repeating `widthMm` across the cloth.
 */
export const FABRIC_UPLOAD_LIMITS = {
  longEdgePx: 1024,
  maxChars: 2_000_000,
  widthMm: { min: 10, max: 1000, start: 150 },
};
