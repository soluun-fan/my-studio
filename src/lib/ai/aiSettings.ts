/** Photo reading limits. The vision model chooses style values; pattern geometry stays in our drafting code. */
export const AI_SETTINGS = {
  /** The browser downscales first, so real uploads stay far below this limit. */
  maxImageBytes: 5_000_000,
  imageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  /** Long edge the browser downscales photos to before sending them to the private vision backend. */
  photoLongEdgePx: 1568,
  /** Largest photo (MB) the browser accepts before shrinking it. */
  photoMaxMb: 20,
} as const;
