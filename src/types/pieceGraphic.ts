import type { ClothPieceId } from "./freePiece";

/**
 * A graphic or logo printed on one piece (F4, display only: never draped): the picture as a data URL, where its middle lies in
 * the piece's own frame (cm, as the 2D outline), how wide it is (cm), its height over its width, and its turn (degrees, clockwise
 * on the sheet).
 */
export type PieceGraphic = {
  id: `graphic-${number}`;
  piece: ClothPieceId;
  name: string;
  src: string;
  x: number;
  y: number;
  width: number;
  aspect: number;
  angle: number;
  /** An embroidery mark of an хээ (D-72): drawn from its construction, its outline marked on the pattern for the embroiderer. */
  motif?: { khee: import("./prints").KheeId };
};

/** What a drag on the sheet can change. */
export type PieceGraphicChange = Partial<Pick<PieceGraphic, "x" | "y" | "width" | "angle">>;

/** The design's graphics and how the 2D sheet and the menu change them (each change one undo step). */
export type GraphicStudio = {
  graphics: PieceGraphic[];
  selected: PieceGraphic["id"] | null;
  select: (id: PieceGraphic["id"] | null) => void;
  add: (graphic: Omit<PieceGraphic, "id">) => void;
  change: (id: PieceGraphic["id"], change: PieceGraphicChange) => void;
  remove: (id: PieceGraphic["id"]) => void;
  /** Why the last upload was refused, or null. */
  refusal: GraphicRefusal | null;
  refuse: (refusal: GraphicRefusal | null) => void;
};

export type GraphicRefusal = "type" | "size" | "unreadable" | "full" | "noPiece";
