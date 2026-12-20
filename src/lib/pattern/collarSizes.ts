/**
 * Collar sizes (cm). A collar sits on the crew neckline with an opening at centre front from ALDM ch.3 ref. 2
 * (`docs/drafting/mens-casual.md`): 10 deep × 3 wide, filled by two placket strips of 6 × 10 folded to 3, the over and the under
 * (D-49). The polo collar is ALD p.72 ref. 7 (`jersey-blocks.md`): the whole neck long, 4 × its finished fall deep, folded in half
 * lengthways. The mandarin is a stand alone (D-50). The shirt collar (ALD p.72 ref. 9, `shirt-block.md`) is about 8 deep with its stand, the
 * separate stand (8 / 2 − 1) = 3, so the collar 5 (D-51). TODO(pattern-maker): the polo's fall and the mandarin's height are ours.
 */
export const COLLAR_CM = {
  placketWidth: 3, placketDepth: 10, poloFall: 3.5, mandarinStand: 3, shirtStand: 3, shirtCollar: 5,
  /** A quarter zip's opening (D-53): as wide as its teeth, as deep as an 18 cm zip. TODO(pattern-maker). */
  zipWidth: 1, zipDepth: 18,
} as const;
