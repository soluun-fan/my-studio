/**
 * Where and how big the deel's knot buttons (сампин) and their loops (шилбэ) are drawn on the 3D garment. DISPLAY ONLY: they
 * sit on the draped cloth and never change the drape or the pattern. The books give the knot and that the loop strip is
 * 0.8–1 cm longer than the button's (DT9 p.28), but not how many or where (D-74): these places are Uran's own, in the
 * traditional order collar, shoulder (З1), underarm (C2), then down the right side. TODO(pattern-maker): count and places.
 */
export const DEEL_KNOT_DISPLAY = {
  /** The collar knot, this far (m) below the neck at the centre front (F), on the outer front. */
  belowNeckM: 0.012,
  /** The underarm knot, this far (m) below C2 down the side seam. */
  belowUnderarmM: 0.015,
  /** The side knots, this far (m) down the side seam below C2 (the waist and below): the drafted six with the three above. */
  sideDownM: [0.09, 0.17, 0.25],
  /** The knot's radius (m): a 13 mm fabric knot, drawn at the size of a made сампин (12–14 mm) so it reads at the viewer's distance (the 9 mm first drawn read as nothing). */
  knotRadiusM: 0.0065,
  /** How far (m) the loop reaches across the opening onto the outer front, how wide the loop is, and its cord's radius. */
  loopLengthM: 0.026,
  loopWidthM: 0.009,
  cordRadiusM: 0.0016,
  /** The long шилбэ loops at the shoulder button (photos 3, 4, 23, 65, 66): this many, this far apart and this long (m). */
  shoulderLoops: { count: 3, apartM: 0.017, lengthM: 0.055 },
  /** The knot and loop sit this far (m) off the cloth along its normal, clear of the drape's surface. */
  liftM: 0.004,
  /** A knot in the garment's own colour is drawn this much darker, so it reads against the cloth. */
  shade: 0.55,
  /** Knots on a satin or brocade deel without a contrast edging: brass-coloured, as the gilt knots worn on festive silk deels. */
  brassHex: "#b8913f",
} as const;
