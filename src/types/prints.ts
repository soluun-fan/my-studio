import type { FabricPrint } from "./fabric";
import type { ClothPieceId } from "./freePiece";

/** One piece's own colour and print over the garment's (D-72): absent fields follow the garment. */
export type PieceDye = { hex?: string; print?: FabricPrint; printHex?: string };

/** The traditional Mongolian ornaments a print, a border or a placed motif can be made of (D-72). */
export type KheeId = "olzii" | "khas" | "alkhan" | "oroolt" | "tumenNaslan" | "roundel";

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
  /** The same хээ as a band round each sleeve end, `depthCm` deep (a photo's embroidered sleeve bands). */
  sleeveBands?: { khee: KheeId; depthCm: number; hex?: string };
  /** A tile cut from the garment in the photo, repeated as the cloth's print when the print is "photo": a small JPEG data URL, `widthCm` square on the cloth. */
  photoTile?: { src: string; widthCm: number };
  /** A badge, logo or graphic cut from the photo and placed on the chest or back: a small data URL, `widthCm` wide. */
  badge?: { src: string; at: BadgePlace; widthCm: number };
};

/** Where a badge cut from a photo sits: on the wearer's left chest, the centre front or the centre back. */
export type BadgePlace = "leftChest" | "centreFront" | "centreBack";

/** A second cloth (D-80, D-90): the colour and print some pieces are cut in, those pieces, and about how much of it they take (same width). */
export type ContrastCloth = { dye: PieceDye; pieces: { id: ClothPieceId; name?: string; look?: import("./addedPart").PartLook }[]; lengthCm: number; meters: number };

/** What a photo reader names as placed on the garment, not repeated over the cloth (D-79). */
export type PlacedMotif = "none" | "chest_roundel" | "back_roundel" | "hem_border" | "sleeve_bands" | "badge";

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
  /** The garment's fabric: one woven from pictures (D-99) shows them on the 2D pieces too. */
  fabric?: import("./fabric").FabricId;
};

/** What was cut from a photo for the studio (D-79): a tile of the garment's cloth to repeat as its print, and a badge or graphic placed on it. */
export type PhotoCrops = {
  tile?: { src: string; widthCm: number }; badge?: { src: string; at: BadgePlace; widthCm: number };
  /** Decorations seen on the garment, cut out and found on the body (D-82). */
  decorations?: import("./photoDecoration").PhotoDecoration[];
};

/** A square on a photo (its pixels): its top-left corner and side. */
export type PhotoSquare = { x: number; y: number; side: number };
