/** AI photo reading. The model reads a photo into style choices only; it never produces geometry. */
export const AI_SETTINGS = {
  model: "claude-opus-5-5",
  effort: "medium",
  maxOutputTokens: 4096,
  /** Claude's per-image limit; the browser downscales first, so real uploads stay far below it. */
  maxImageBytes: 5_000_000,
  imageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  /** Long edge the browser downscales photos to (Claude resizes anything larger anyway). */
  photoLongEdgePx: 1568,
  maxUrlChars: 2000,
} as const;
