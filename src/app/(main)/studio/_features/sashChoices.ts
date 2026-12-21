/** What the studio offers for a belt: none, or a sash by its width (`SASH_WIDTHS_CM`). */
export const SASH_CHOICES = ["none", "narrow", "medium", "wide"] as const;
export type SashChoice = (typeof SASH_CHOICES)[number];
