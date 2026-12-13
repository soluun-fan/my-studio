import type { Point } from "@/types/pattern";

/** Body measurements for the traditional women's deel, in cm as taken (docs/drafting/deel.md §1). */
export type DeelMeasurementsCm = {
  length: number;
  sleeve: number;
  bust: number;
  hip: number;
  neck: number;
  wrist: number;
};

/** Choices the source leaves to the maker, in cm (docs/drafting/deel.md §2 steps 3, 9, 13, 14). */
export type DeelOptions = {
  fittedWaist: boolean;
  bodyEase: number;
  hemFlare: number;
  /** С3: room added to the wrist at the sleeve end and the underarm (owner's chart, 3–5 cm; 0 = the textbooks). */
  sleeveEase: number;
  napeToWaist: number;
  waistToHip: number;
};

/** Everything the draft needs, in cm as entered (the engine works in mm). */
export type DeelInput = { measurements: DeelMeasurementsCm; options: DeelOptions };

export type DeelPointName = "A" | "A1" | "A2" | "B" | "C" | "C1" | "C2" | "C3" | "D" | "Z" | "Z1" | "H";

export type DeelCheckId = "sleeve_past_side" | "hip_ease" | "enger_room";

export type DeelCheck = { id: DeelCheckId; passed: boolean; severity: "error" | "warning"; measured?: number; limit?: number };

/** A guide line drawn on the block (construction only, never cut). */
export type DeelGuide = { from: Point; to: Point };

/** Stand collar half, back centre at x = 0 (on fold), base on y = 0, top at y = −height. */
export type DeelCollar = {
  outline: Point[];
  /** Back fold to the front end, the edge sewn to the neck. */
  base: Point[];
  /** Front end, up and round the corner to the top edge. */
  front: Point[];
  /** On the base: where the shoulder fold of the deel meets it (matched when sewing). */
  shoulderNotch: Point;
  /** The books' collar length, neck ÷ 2 (mm), to compare with the base. */
  textbookLength: number;
};

/** The drafted quarter block and collar, all in mm. A = (0, 0), x to the side, y down. */
export type DeelDraft = {
  points: Record<DeelPointName, Point>;
  /** Closed outline of the quarter block (front neck, centre, hem, side, underarm, sleeve, shoulder fold). */
  outline: Point[];
  /** Back neck, above the shoulder fold, from the centre to the fold. */
  backNeck: Point[];
  /** Front neck, from the fold to the centre line. */
  frontNeck: Point[];
  /** The neckline's sewing line, 1 cm into the cloth from the cut necks above (`deelNeckSeam`). */
  neckSeam: { back: Point[]; front: Point[] };
  /** Opening of the outer front panel: З → З1 → curve → C2. */
  enger: Point[];
  guides: DeelGuide[];
  waistY: number;
  hipY: number;
  collar: DeelCollar;
  checks: DeelCheck[];
};

/** A deel opened from a photo: the length and sleeve the photo showed, put into its form. */
export type DeelPhotoStart = Partial<Pick<DeelMeasurementsCm, "length" | "sleeve">>;
