/**
 * The photo reader's catalogue (docs/research/photo-accuracy-plan.md E2): every part a garment photo is read for, and for each
 * value how it looks and how to tell it from its neighbours. The prompt is built from it, so a new drafted element teaches the
 * reader by adding one choice here (its words, in the reader's language: English).
 */
export type PhotoChoice = {
  /** The value the reading answers, as in `teePhotoReadingSchema`. */
  value: string;
  /** What it looks like on a garment, and what sets it apart from the nearest other choice. */
  look: string;
};

export type PhotoPart = {
  /** The reading's field. */
  field: string;
  /** Said before the choices: what the field is about, and which garments have it. */
  about?: string;
  choices: PhotoChoice[];
  /** What to answer when the garment has no such part (always with source "guessed"). */
  otherwise?: string;
};
