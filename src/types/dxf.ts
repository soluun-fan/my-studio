import type { Point } from "./pattern";

/**
 * A pattern piece read from an AAMA / ASTM D6673 DXF file (plan I3, for B13's import), in pattern cm with y down as drafted
 * pieces are. `cut` is the piece boundary (layer 1); the rest is there only when the file has it.
 */
export type DxfPiece = {
  name: string;
  /** How many to cut ("Quantity:"), 1 when the file does not say. */
  quantity: number;
  cut: Point[];
  /** Sew line (layer 14). */
  seam?: Point[];
  /** Grain line (layer 7): from, to. */
  grain?: [Point, Point];
  /** Mirror line (layer 6): the piece is cut on the fold along it. */
  mirror?: [Point, Point];
  /** Notches (layer 4): where each meets the boundary. */
  notches: Point[];
};

/** What `readPatternDxf` gives: the pieces and the units the file declared ("Units:"), metric when it did not say. */
export type DxfPattern = { pieces: DxfPiece[]; units: "metric" | "english" };
