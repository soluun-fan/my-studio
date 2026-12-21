/** Photo reading limits. The vision model chooses style values; pattern geometry stays in our drafting code. */
export const AI_SETTINGS = {
  /** The browser downscales first, so real uploads stay far below this limit. */
  maxImageBytes: 5_000_000,
  imageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  /** Long edge the browser downscales photos to before sending them to the private vision backend. */
  photoLongEdgePx: 1568,
  /** The local vision model answers in about 20 s; past this the reading is reported as busy instead of hanging. */
  visionTimeoutMs: 120_000,
  /** A hosted reader (Gemini, Groq) slower than this passes the photo to the next reader. */
  hostedTimeoutMs: 40_000,
  /** Longest description of parts the describe-it box sends (D-67): a sentence or two. */
  describeMaxChars: 200,
  /** Pose finding is a bonus for the hem length; it never holds up the reading for longer than this. */
  poseTimeoutMs: 20_000,
} as const;
