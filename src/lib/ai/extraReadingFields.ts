/**
 * The reading's fields asked in the extras request (D-87), apart from the core reading: one answer schema with every field was
 * rejected by Claude live ("The compiled grammar is too large", 400, 2026-12-23). Each has a default in `teePhotoReadingSchema`
 * (`.catch`, or optional), so a failed or late extras request leaves the reading whole. A new field that has a default goes here.
 */
export const EXTRA_READING_FIELDS = [
  "hemShape", "sideSlits", "legShape", "beltWidth", "trimColour", "knotButtons", "deelCollar", "deelSleeveEnd", "cuff", "trimWidth", "sashPattern", "beltKind", "deelOpening",
  "lowerGarment", "lowerFit", "lowerLength", "placedMotif", "parts",
  // The garment in everyday words (D-93).
  "garmentType",
] as const;
