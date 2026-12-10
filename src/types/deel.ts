import type { Point } from "@/types/pattern";

/** Body measurements for the traditional women's deel, in cm as taken (docs/drafting/deel.md §1). */
export type DeelMeasurementsCm = {
  length: number;
  sleeve: number;
  bust: number;
  hip: number;
  neck: number;
};

/** Choices the source leaves to the maker, in cm where a length (docs/drafting/deel.md §2 steps 9, 13, 18). */
export type DeelOptions = {
  fittedWaist: boolean;
  napeToWaist: number;
  waistToHip: number;
  engerWidth: number;
};

/** Everything the draft needs, in cm as entered (the engine works in mm). */
export type DeelInput = { measurements: DeelMeasurementsCm; options: DeelOptions };

export type DeelPointName = "A" | "A1" | "A2" | "B" | "C" | "C1" | "C2" | "C3" | "D" | "Z" | "Z1" | "H";

export type DeelCheckId = "sleeve_past_side" | "hip_ease" | "enger_room" | "bust_in_table";

export type DeelCheck = { id: DeelCheckId; passed: boolean; severity: "error" | "warning"; measured?: number; limit?: number };

/** A guide line drawn on the block (construction only, never cut). */
export type DeelGuide = { from: Point; to: Point };

/** The drafted quarter block and collar, all in mm. A = (0, 0), x to the side, y down. */
export type DeelDraft = {
  points: Record<DeelPointName, Point>;
  /** Closed outline of the quarter block (front neck, centre, hem, side, underarm, sleeve, shoulder fold). */
  outline: Point[];
  /** Back neck, above the shoulder fold. */
  backNeck: Point[];
  /** Inner front panel neck, 1 cm lower. */
  innerNeck: Point[];
  /** Opening of the outer front panel: З → З1 → curve → C2. */
  enger: Point[];
  guides: DeelGuide[];
  waistY: number;
  hipY: number;
  /** Collar, back centre at x = 0 (on fold), base on y = 0, top at y = −height. */
  collar: Point[];
  checks: DeelCheck[];
};
