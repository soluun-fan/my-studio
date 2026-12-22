/**
 * F4 graphics: the picture types taken, the largest file read (bytes), the longest side a raster is kept at (px, so a photo
 * shrinks before it is saved), the clear pixels round a picture drawn on the cloth (its edge repeats wherever the cloth lies outside it), the largest picture kept (data URL characters), how many a design keeps (no visible ceiling since D-86: a safety bound on the saved design's size), and their sizes (cm).
 */
export const GRAPHIC = {
  types: ["image/png", "image/jpeg", "image/svg+xml"],
  mostFileBytes: 10 * 1024 * 1024,
  longestPx: 1024,
  padPx: 2,
  mostChars: 700_000,
  most: 40,
  smallestCm: 1,
  widestCm: 200,
  firstWidthCm: 10,
} as const;
