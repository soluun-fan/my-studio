import type { Point } from "@/types/pattern";

/** How the deel should sit. Only `slim` (fitted waist) comes from the source; `loose` is our assumption. */
export type DeelFit = "slim" | "regular" | "loose";

/** Seam allowances in mm. Not in the source (docs/drafting/deel.md §3): defaults are ours and can be changed. */
export type DeelAllowances = { seam: number; hem: number; sleeveEnd: number; neck: number; collar: number };

/** A line drawn on a piece besides its outline: an extra cut line for one layer, or a mark (never cut). */
export type DeelPieceLine = { kind: "cut" | "mark"; label: "backNeck" | "innerNeck" | "enger" | "shoulderNotch"; points: Point[]; net?: Point[]; labelAt?: Point };

/** One pattern piece, mm, in its own coordinates (the draft's: A = (0, 0), x to the side, y down). */
export type DeelPatternPiece = {
  id: "body" | "collar";
  /** Sewing line. */
  net: Point[];
  /** Cutting line: net plus allowances; fold edges get none. */
  cut: Point[];
  folds: [Point, Point][];
  grain: [Point, Point];
  lines: DeelPieceLine[];
};

/** A labelled measurement drawn on the sheet: from → to, value in mm. */
export type DeelDimension = { from: Point; to: Point; value: number; label: "length" | "half" | "sleeve" | "collar" };

/** Everything the sheet and the instructions show, in mm. */
export type DeelPattern = {
  pieces: DeelPatternPiece[];
  dimensions: DeelDimension[];
  allowances: DeelAllowances;
  /** The bust actually drafted with, in cm (the fit may add ease). */
  draftedBust: number;
  fittedWaist: boolean;
};

/** What the photo changes in the pattern: hem flare (cm, null = the source's demo value), a band cuff, a stand collar. */
export type DeelDesign = { hemFlare: number | null; cuffBand: boolean; collar: boolean };

/** How long a deel is in a photo, by where its hem falls. */
export type DeelLengthClass = "ankle" | "mid_calf" | "knee" | "above_knee";

/**
 * What a photo shows of a deel's design, carried to the studio so the 3D deel looks like it: the pattern's design choices, a
 * fitted waist, a sash, how long it is and a contrasting trim colour (collar and cuffs). Never sizes: those are the wearer's.
 */
export type DeelStyle = DeelDesign & { fitted: boolean; sash: boolean; length: DeelLengthClass | null; trimHex: string | null };

/** Fabric colours sampled from the photo (hex): the main cloth and, if there is one, a contrasting trim. */
export type DeelColours = { main: string; accent: string | null };

/** A whole piece as it is cut (not a folded quarter), mm, for the piece layout. */
export type DeelGarmentPiece = {
  id: "back" | "outerFront" | "innerFront" | "collar" | "collarInterfacing" | "cuff";
  net: Point[];
  cut: Point[];
  /** How many to cut. */
  count: number;
  /** Cut from the contrasting fabric. */
  contrast: boolean;
  /** Fold lines drawn on the piece (a folded band). */
  folds: [Point, Point][];
  /** Matching marks on the sewing line (cut as short nicks into the allowance). */
  notches?: Point[];
};
