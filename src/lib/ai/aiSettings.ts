/** Photo reading limits. The vision model chooses style values; pattern geometry stays in our drafting code. */
export const AI_SETTINGS = {
  /** The browser downscales first, so real uploads stay far below this limit. */
  maxImageBytes: 5_000_000,
  imageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  /** Long edge the browser downscales photos to before sending them to the private vision backend. */
  photoLongEdgePx: 1568,
  /**
   * The local vision model answers in 30–100 s on a laptop (2026-12-22: the хантааз photo, 609 tokens at 6–9 a second); past this
   * the reading is reported as busy instead of hanging. In a chain with hosted readers the route's deadline ends it sooner.
   */
  visionTimeoutMs: 170_000,
  /** A hosted reader (Gemini, Groq) slower than this passes the photo to the next reader. */
  hostedTimeoutMs: 40_000,
  /** Longest description of parts the describe-it box sends (D-67): a sentence or two. */
  describeMaxChars: 200,
  /** Pose finding is a bonus for the hem length; it never holds up the reading for longer than this. */
  poseTimeoutMs: 20_000,
  /**
   * The whole reading, every reader together, ends by this (ms): under the photo route's `maxDuration` (120 s), so the visitor
   * hears "busy" instead of the host cutting the request off half way down the chain (Claude, Gemini and Groq can take 40 s each).
   */
  routeDeadlineMs: 110_000,
  /** The same with only the local model to ask: it runs on this computer, where no host cuts the request off at 120 s. */
  localRouteDeadlineMs: 180_000,
  /**
   * A photo is read twice at once and the choices the two disagree on are asked in the studio (`readTwice`). Once one reading is
   * in, the other is waited for this long (ms) at most; later, the first is used alone, so a slow second never holds the photo up.
   */
  secondReadGraceMs: 8_000,
  /**
   * Decorations are asked in a request of their own beside the reading (D-86). Once the reading is in, they are waited for this
   * long (ms) at most; later, the reading goes without them, so a slow or failing decorations reader never holds the photo up.
   */
  decorationsGraceMs: 8_000,
  /**
   * The trims, deel parts, what is worn below and the sewn-on parts are asked in a request of their own beside the reading (D-87,
   * `extrasAsk`). Once the reading is in, they are waited for this long (ms) at most; later, those fields read their defaults.
   */
  extrasGraceMs: 10_000,
  /**
   * The most top-level fields one reader request asks (D-88): each ask is cut into chunks of at most this many, asked at once.
   * Claude compiles each answer schema into a grammar and refuses one that is too large (400): live on 2026-12-23, 13 reading
   * fields were taken and 18 or 19 refused.
   */
  readerChunkFields: 10,
} as const;
