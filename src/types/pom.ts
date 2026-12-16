/**
 * The named measurements read off a pattern (plan B11, CLO's POM list; the tech pack's table, I4). Circumferences are round the
 * whole garment (a half cut on the fold counted twice), lengths along one seam; all on the seam line, so finished sizes.
 */
export type PomKey =
  | "neck" | "chest" | "waist" | "hip" | "hem" | "armhole" | "shoulder" | "centreFrontLength" | "centreBackLength"
  | "sleeveLength" | "bicep" | "sleeveOpening" | "capHeight" | "inseam" | "outseam" | "frontRise" | "backRise" | "thigh" | "legOpening";

/** One measurement (cm) and whether it goes round the body. */
export type PomRow = { key: PomKey; cm: number; isRound: boolean };
