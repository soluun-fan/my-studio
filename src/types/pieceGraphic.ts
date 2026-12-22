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
  /** A decoration copied from a photo (D-82): what it is, so the pattern marks where it is sewn or placed. */
  decoration?: { kind: import("./photoDecoration").DecorationKind };
  /** On one of a pair of pieces (a sleeve, a jacket's front, a trouser leg), only the wearer's left or right one carries it; absent: both. */
  side?: "left" | "right";
  /** On a piece cut in one over the shoulder (the deel's body, D-83), the layer that carries it: its front or its back; absent: the front. */
  face?: "front" | "back";
};

/** What a drag on the sheet can change. */
export type PieceGraphicChange = Partial<Pick<PieceGraphic, "x" | "y" | "width" | "angle" | "face" | "side">>;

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
