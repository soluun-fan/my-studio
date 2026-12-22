import type { FabricPrint } from "./fabric";
import type { ClothPieceId } from "./freePiece";

/** One piece's own colour and print over the garment's (D-72): absent fields follow the garment. */
export type PieceDye = { hex?: string; print?: FabricPrint; printHex?: string };

/** The traditional Mongolian ornaments a print, a border or a placed motif can be made of (D-72). */
export type KheeId = "olzii" | "khas" | "alkhan" | "oroolt" | "tumenNaslan";

/** Where a single placed motif sits: on the centre line of the back or of the front. */
export type MotifPlace = "centreBack" | "centreFront";

/**
 * How the cloth's print is laid on the pattern (D-72), kept in the design (`GarmentSpec.prints`), never draped:
 * each piece's own colour and print, whether stripes and checks are matched across the main seams (default on), whether the
 * print is laid one way (every piece pointing up the cloth; default: as the print is), a border of хээ along the hems, and one
 * motif placed on the centre back or centre front.
 */
export type PrintPlan = {
  pieces?: Partial<Record<ClothPieceId, PieceDye>>;
  isUnmatched?: boolean;
  isOneWay?: boolean;
  border?: { khee: KheeId; depthCm: number; hex?: string };
  motif?: { khee: KheeId; at: MotifPlace; widthCm: number; hex?: string };
};

/** How a print repeats (mm along the cloth's width `u` and length `v`; 0: it does not repeat that way), where a mirror line can sit on it (upright, `mirrorU`, and across, `mirrorV`), and whether it has an up and a down. */
export type PrintRepeat = { u: number; v: number; mirrorU: number; mirrorV: number; isOneWay: boolean };

/** One line of a drawn ornament: points (mm in its tile), closed or open, how wide it is drawn and the gap kept round it where it crosses over another. */
export type KheeStroke = { points: { x: number; y: number }[]; isClosed?: boolean; width: number; halo?: number };

/** An ornament drawn by our own construction: its tile (mm square, dividing the fabric tile), its lines in drawing order and filled squares drawn under them. */
export type KheeDrawing = { tileMm: number; strokes: KheeStroke[]; rects?: { x: number; y: number; width: number; height: number }[] };

/** What draws the print on the 2D pieces and the 3D cloth (D-72): the design, its drafted pattern and the garment's colours, and how the design is changed. */
export type ClothLook = {
  spec: import("./pattern").GarmentSpec; pattern: import("./pattern").DraftedPattern; dye: import("./fabric").FabricDye;
  setSpec: import("react").Dispatch<import("react").SetStateAction<import("./pattern").GarmentSpec>>;
  /** The garment's fabric: one woven from pictures (D-77) shows them on the 2D pieces too. */
  fabric?: import("./fabric").FabricId;
};
