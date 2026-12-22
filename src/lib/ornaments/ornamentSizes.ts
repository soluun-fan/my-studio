/**
 * The ornaments' sizes (D-73, cm): our own workroom numbers, not from a drafting source. TODO(pattern-maker): every one.
 * A binding is cut four times as wide as it shows (seam, front, back, turned under); bias strips are cut at most `biasStrip`
 * long (a 45° line across 150 cm cloth gives about 200 cm, less the ends), joined with `join` of cloth per seam, with `ends` to
 * overlap where a binding closes on itself or turns in at an end. Knot buttons are tied from bias tubing `tubeCut` wide: `knot`
 * long for each knot, `loop` long for each loop, with `tubeSpare` over to turn the tube through. A bow's ribbon is a fifth of
 * its tied depth wide, within `ribbon`.
 */
export const ORNAMENT_SIZES = {
  bindingCut: 4,
  biasStrip: 100,
  join: 2,
  ends: 4,
  tubeCut: 2.4,
  knot: 18,
  loop: 7,
  tubeSpare: 8,
  /** The first and last button sit this share of the opening in from its ends. */
  knotEnds: 0.06,
  ribbon: { share: 0.2, min: 1.5, max: 5 },
  /** A bow's knot uses three ribbon widths of strip. */
  bowKnot: 3,
} as const;
