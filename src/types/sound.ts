/** The sounds of «Амьдаар оёх» (owner, 2026-12-23), named as the files in `public/sounds/` are. */
export type SewingSoundName =
  | "ambient-loop"
  | "pieces-rustle"
  | "thread-pull"
  | "sew-loop-slow"
  | "sew-loop-fast"
  | "step-done"
  | "button-snap"
  | "finish";

/** What a step of a garment sewn step by step sounds like: pieces laid out, a seam sewn slowly or fast, or buttons done up. */
export type StageSound = "rustle" | "slow" | "fast" | "buttons";
