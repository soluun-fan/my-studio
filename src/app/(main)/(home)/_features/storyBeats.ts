/**
 * The story's beats as scroll progress (0..1 through the pinned section). Chapter text is placed on the same
 * numbers, so words and cloth always agree. Order follows the deel's making (docs/drafting/deel.md §2).
 */
export const STORY_BEATS = {
  loose: 0,
  foldShoulder: [0.08, 0.17],
  foldCentre: [0.17, 0.26],
  draw: [0.28, 0.4],
  cut: [0.42, 0.47],
  fall: [0.46, 0.54],
  openCentre: [0.54, 0.6],
  openShoulder: [0.6, 0.66],
  dye: [0.6, 0.8],
  wear: [0.68, 0.79],
  inflate: [0.74, 0.86],
  trim: [0.84, 0.91],
  rod: [0.86, 0.92],
  turn: [0.9, 1],
  /** Where each chapter's words sit (centre of the screen at this progress). */
  chapters: [0, 0.16, 0.34, 0.49, 0.62, 0.76, 0.87, 1],
  /** With reduced motion each chapter shows one still: its step finished (no tweening between them). */
  rest: [0, 0.27, 0.41, 0.56, 0.67, 0.86, 0.93, 1],
} as const;
