/**
 * Settings for the cuttable deel pattern. NONE of these come from the source (docs/drafting/deel.md §3 says seam
 * allowances are not given): they are ordinary dressmaking defaults, kept here so a pattern maker can change them.
 * TODO(pattern-maker): confirm against a deel maker's practice.
 */
export const DEEL_PATTERN_SETTINGS = {
  /** Seam allowances, mm: side, underarm and sleeve seams; hem; sleeve end (the cuff is not drafted); necks; collar. */
  allowances: { seam: 10, hem: 30, sleeveEnd: 20, neck: 10, collar: 10 },
  /** Fit "loose": draft as if the bust were this many cm larger (more body width, deeper underarm). Assumption. */
  looseBustEase: 8,
  /** Side of the printed calibration square, mm. */
  calibrationMm: 100,
  /** Free border around the pieces on the sheet, mm. */
  sheetMargin: 30,
  /** Gap between the body block and the column with the collar and notes, mm. */
  columnGap: 70,
  /** Printable area of one A4 tile (portrait, 10 mm margins), mm. */
  tileWidth: 190,
  tileHeight: 277,
  /** Hem flare (cm, DT9 p.25 range 6–10) picked from the photo's silhouette: A-line → the top of the range, straight → the bottom. */
  flareBySilhouette: { a_line: 10, straight: 6 },
  /** Finished depth of a straight band cuff seen in the photo, mm. Our assumption: DT11's cuffs are not transcribed yet. */
  cuffBandDepth: 100,
  /** Gap between pieces on the piece layout, mm. */
  layoutGap: 80,
  /** The worn preview (metres): points round each ring, cloth kept this far off the body, body sampled this far above and below a ring. */
  fitting: { segments: 48, clearance: 0.012, band: 0.02, rings: 22, flatness: 0.68 },
  /** Waist (cm) the preview's mannequin is given when none is entered: the deel draft itself never uses the waist. */
  mannequinWaist: 76,
  /** Height (cm) the "example measurements" button fills in, next to the source's example woman. */
  exampleHeight: 165,
} as const;
