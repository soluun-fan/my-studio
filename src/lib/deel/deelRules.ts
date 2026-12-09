/**
 * Every fixed number of the traditional women's deel draft, in mm, as given by the source
 * (docs/drafting/deel.md, Oyunjargal Dash video, cited as OYU m:ss). Nothing here is invented: ranges keep the
 * speaker's own choice as the value used.
 */
export const DEEL_RULES = {
  /** OYU 0:35–0:44: women's bust allowance added to the length. */
  bustLengthAllowance: 30,
  /** OYU 1:19–1:35: A–A1 = bust ÷ 4 + 5 cm. */
  bodyEase: 50,
  /** OYU 2:46 (on-screen table): bust (cm) → A1–C underarm depth (cm). */
  underarmTable: [
    [88, 21.7],
    [92, 22.2],
    [96, 22.7],
    [100, 23.2],
    [104, 24.0],
    [108, 24.8],
    [112, 25.6],
    [116, 26.4],
    [120, 27.2],
  ] as const,
  /** OYU 2:53–3:33: sleeve width 15 cm at bust 88 cm, +0.3 cm per 4 cm of bust. */
  sleeveWidthAt88: 150,
  sleeveWidthStep: 3,
  /** OYU 3:53–4:00: C–C1 and C–C2 (5.5–6 cm, speaker uses 5.5). */
  underarmLeg: 55,
  /** OYU 4:17–4:27: C–C3 curve depth. */
  underarmDepth: 20,
  /** OYU 5:03: hem flare at the side seam for women. */
  hemFlare: 70,
  /** OYU 5:20–5:39: hip check, block width ≥ hip ÷ 4 + 1 cm. */
  hipEase: 10,
  /** OYU 6:13: fitted waist, 1 cm in at the side. */
  fittedWaistIn: 10,
  /** OYU 7:38–8:12: A–З = neck ÷ π − 2 cm (speaker: 1.8–2). */
  neckDepthReduction: 20,
  /** OYU 10:59–11:02: back neck above the shoulder fold (0.5–1 cm, speaker uses 0.5). */
  backNeckScoop: 5,
  /** OYU 11:20–11:35: the neck hole is 0.5 cm narrower than it is tall (0.25 each side). */
  neckNarrowing: 5,
  /** OYU 11:50–12:40: inner front panel neck cut 1 cm lower. */
  innerNeckDrop: 10,
  /** OYU 8:52–9:00: энгэр curve, 5 cm along the corner's bisector. */
  engerBisector: 50,
  /** OYU 9:31–9:40: collar height 4–4.5 cm. */
  collarHeight: 45,
  /** OYU 9:40–10:06: collar base rises 1 cm at the front end, from the third nearest it; top front taken in 1 cm. */
  collarRise: 10,
  collarTopIn: 10,
} as const;
