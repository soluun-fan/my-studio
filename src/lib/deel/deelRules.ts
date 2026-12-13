/**
 * Every fixed number of the traditional deel base block, in mm, as given by the school textbooks (docs/drafting/deel.md):
 * DT9 = «Дизайн технологи IX» p.25 Fig. 2.2, DT11 = «Дизайн зураг зүй, технологи XI» p.97 Fig. 2.1.1 and p.98 Fig. 2.1.2.
 * Nothing here is invented: where the books give a range, the value used lies inside both books' ranges.
 */
export const DEEL_RULES = {
  /** DT9 p.25, DT11 p.97: A1–C = wrist + 5 cm. */
  underarmBelowWrist: 50,
  /** DT9 p.25, DT11 p.97: C–C1 along the sleeve underarm line. */
  underarmSleeveLeg: 70,
  /** DT9 p.25, DT11 p.97: C–C2 down the side line. */
  underarmSideLeg: 60,
  /** DT9 p.25: C–C3 2 cm; DT11 p.97: 2–3 cm. */
  underarmDepth: 20,
  /** DT9 p.25, DT11 p.97: the hem rises 1.5 cm at the side seam. */
  hemRise: 15,
  /** DT9 p.25, DT11 p.97: A–З = neck ÷ 4 + 1 cm. */
  engerDepthAdd: 10,
  /** DT9 p.25, DT11 p.97: З–З1 = neck ÷ 4 + 2 cm. */
  engerWidthAdd: 20,
  /** DT9 p.25 (4.5, 7, 5 cm), DT11 p.97 (4.5–5.5, 7, 5 cm): the энгэр curve off its chord З1–C2 at the quarter points. */
  engerOffsets: [45, 70, 50] as const,
  /** DT9 p.25, DT11 p.98: neck template radius = neck ÷ 8. */
  neckRadiusDivisor: 8,
  /** DT9 p.25, DT11 p.98: the front quarter of the neck template is 1 cm deeper at the centre. */
  frontNeckDrop: 10,
  /**
   * DT9 p.30–31, DT11 p.109: sewn 1 cm from the cut edge. The neck template (radius neck ÷ 8) is the cut line; sewn 1 cm in,
   * the neckline is about the neck measurement round, as the collar is (docs/drafting/deel.md §3).
   */
  neckSewnIn: 10,
  /** DT9 p.25, DT11 p.97: collar height at the back = neck ÷ 10 + 1 cm. */
  collarHeightAdd: 10,
  /** DT9 p.25, DT11 p.97: collar base rises 1 cm at the front end, from the middle of its length. */
  collarRise: 10,
  /** DT9 p.25, DT11 p.97: the top front corner of the collar is rounded 1.5 cm each way. */
  collarCorner: 15,
  /** Oyunjargal Dash video 5:20–5:39 (not in the textbooks): hip check, block width ≥ hip ÷ 4 + 1 cm. */
  hipEase: 10,
  /** Oyunjargal Dash video 6:13 (not in the textbooks): fitted waist option, 1 cm in at the side. */
  fittedWaistIn: 10,
} as const;
