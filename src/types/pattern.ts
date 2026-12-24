import type { ClothPieceId } from "./freePiece";
import type { StyleOptions } from "./style";

/** What the studio drafts. A spec without `kind` is a tee. */
export type GarmentKind = "tee" | "dress" | "skirt" | "pants" | "deel" | "jacket" | "vest";
export type { DressSkirt, DressSleeve, Fit, Neckline, SeamAllowance, SleeveStyle, StyleOptions } from "./style";
/** Then the хантааз's shoulder width across the back, asked of it alone (D-106): absent, its block takes the size chart's. */
export type MeasurementKey = "chest" | "waist" | "hip" | "length" | "sleeve" | "shoulder"; export type Measurements = Record<Exclude<MeasurementKey, "shoulder">, number> & { shoulder?: number };

export type GarmentSpec = {
  kind?: GarmentKind;
  measurements: Measurements;
  style: StyleOptions;
  /** A deel's own entries (plan L9, P1): neck, wrist and the maker's options; bust, hip, length and sleeve come from `measurements` (`deelInputOf`). */ deel?: import("./deel").DeelInput;
  /** Outline points moved by hand in the 2D pattern, kept over the draft. */ pointMoves?: PointMoves;
  /** Pieces drawn by hand (`FreePiece`, at most 24, checked by `freePiecesSchema`). */ freePieces?: import("./freePiece").FreePiece[];
  /** Parts generated from a few numbers (ruffle, tier, peplum, patch …), checked by `addedPartsSchema`. */ addedParts?: import("./addedPart").AddedPart[];
  /** A garment of drawn pieces only (video step 2, "start from nothing"): nothing is drafted; absent = the kind's draft. */ isDrawnOnly?: boolean;
  /** Particle distance per piece (mm, plan D1, CLO's) in the finished drape; the coarse and live cloth keep the same share (`pieceFinenessOf`). */ pieceParticles?: Partial<Record<ClothPieceId, number>>;
  /** Pieces scaled by hand (CLO's Transform Pattern), 1 = as drafted, applied with the point moves. */ pieceScales?: Partial<Record<ClothPieceId, number>>;
  /** Seams sewn or unpicked by hand (C1–C5, `SeamEdits`, checked by `seamEditsSchema`); absent = the draft's seams only. */ seams?: import("./sewing").SeamEdits;
  /** Zippers (G2) made from seams sewn by hand, each with how far it is zipped up; sent to the drape as `trims.zippers`. */ zippers?: import("./zipper").Zipper[];
  /** Lines and shapes drawn inside pieces (B4, `InternalLine`, checked by `internalLinesSchema`). */ internalLines?: import("./internalLines").InternalLine[];
  /** Points added, edges bent or straightened by hand (CLO's Edit Curve Point), after `pointMoves`. */ outlineEdits?: import("./outlineEdits").OutlineEdits;
  /** Seam allowances set by hand per edge, with corner styles (plan B6). */ allowances?: import("./allowance").GarmentAllowances;
  /** Pieces put on an arrangement point round the avatar (C6), by piece key; absent = each starts where its garment lays it. */ arrangement?: import("./arrangement").Arrangement;
  /** Graphics and logos printed on pieces (F4): display only, left out of every drape. */ graphics?: import("./pieceGraphic").PieceGraphic[];
  /** How the print is laid on the pieces (D-72): each piece's colour and print, matching, border, placed motif; display and cutting only, never draped. */ prints?: import("./prints").PrintPlan;
};
export type Point = { x: number; y: number };
/**
 * Outline points moved by hand (CLO's Edit Pattern): per piece, each point's name (`outlineVertices`) and how far (cm) it moved
 * from where the draft puts it. Kept as offsets, so the garment re-drafted to other measurements keeps the edit.
 */
export type PointMoves = Partial<Record<ClothPieceId, Record<string, Point>>>;
/**
 * Where a piece lies on the 2D sheet when moved by hand (CLO's Transform Pattern): cm from where the layout put it, degrees
 * turned about its centre, and mirrored left to right. Layout only: the grain turns with the piece and the 3D garment is the same.
 */
export type PiecePlacement = { x: number; y: number; rotation: number; flip: boolean };
export type PieceLayout = Partial<Record<ClothPieceId, PiecePlacement>>;

/** An outline edge along the seam line; `edge` names the garment edge (neck…) for 3D; `continues`: split by an added point. */
export type OutlineSegment =
  | { kind: "line"; to: Point; onFold?: boolean; isHem?: boolean; edge?: string; continues?: boolean }
  | { kind: "cubic"; c1: Point; c2: Point; to: Point; onFold?: boolean; isHem?: boolean; edge?: string; continues?: boolean };

export type Notch = { at: Point; angle: number; count: 1 | 2 };
/** What a guide line marks when not a fold: a knot button's place, a pocket's or patch's place. */
export type GuideMark = "button" | "place"; export type PieceGuide = { from: Point; to: Point; mark?: GuideMark };
export type DimensionKind = "quarterChest" | "length" | "shoulder" | "bicep" | "cap" | "bandLength" | "bandWidth" | "quarterHip" | "legWidth";
export type Dimension = { from: Point; to: Point; kind: DimensionKind; value: number; offset: number };

/** Pattern pieces, shared by the 2D pattern and the 3D garment (both sleeves map to "sleeve"). */
export type PieceId =
  | "front" | "back" | "sleeve" | "neckband" | "skirtFront" | "skirtBack" | "pantsFront" | "pantsBack" | "waistband" | "sash" | "topBand" | "armholeBand" | "collar" | "collarStand" | "placket" | "pocket" | "cuff" | "hood"
  | "deelBody" | "deelBack" | "deelOuterFront" | "deelInnerFront" | "deelSleeve" | "deelCollar"
  | "facing" | "hemBand" | "deelCuff"
  | "topSleeve" | "underSleeve" | "underCollar" | "topCollar" | "liningBack" | "liningFront" | "liningTopSleeve" | "liningUnderSleeve"
  | "deelCollarEdging" | "deelOpeningEdging" | "deelHemEdging" | "deelSleeveEdging" | "deelOpeningFacing" | "deelHemFacing" | "deelInnerHemFacing" | "deelSleeveFacing"
  | "deelButtonStrip" | "deelLoopStrip" | "deelInnerEnger" | "vestOuterFront" | "vestInnerFront" | "vestBackNeckFacing" | "vestOuterFacing" | "vestInnerFacing" | "vestBackArmholeFacing" | "vestFrontArmholeFacing";

export type PieceDraft = {
  id: ClothPieceId;
  cut: "fold" | "pair" | "single";
  /** Dashed guide lines inside the piece: a fold line (the neckband's) unless `mark` says what else (`GuideMark`). */ guides?: PieceGuide[]; /** Drafted lines inside the piece, captioned (the deel's энгэр and back neck). */ marks?: import("./pieceMark").PieceMark[];
  start: Point;
  outline: OutlineSegment[];
  notches: Notch[];
  grainline: { from: Point; to: Point };
  labelAt: Point;
  dimensions: Dimension[];
  /** Set by outline edits: each corner's name (drafted, or `<segment key>+<n>` added) and each segment's part key. */ pointNames?: string[]; partKeys?: string[];
  /** A piece drawn by hand carries the name the user gave it (drafted pieces are named by `id`). */ name?: string;
  /** A generated part (`addedParts`): how it is cut, and what it looks like (its name when it was given none). */ part?: import("./addedPart").PartShape; look?: import("./addedPart").PartLook;
  /** Allowances (cm) the drafting book sets per edge name (a blazer's 4 cm hem, D-68), over the garment's seam and hem allowance; edges set by hand still win. */ bookAllowances?: Record<string, number>;
  /** How many are cut, when `cut` ("single") does not say: a ruffle's panels, a sleeve flounce's two rings; with `cut` "fold", each opened on its fold(s). */ copies?: number; /** Pieces cut again from interfacing (the deel's outer collar, D-95): printed on the piece, kept out of the self-cloth marker and estimate. */ interfacing?: number;
  /** Hem allowance (cm) the draft states when its outline marks no hem (the deel's body, DEEL_PATTERN_SETTINGS); printed on the piece only. */ hemAllowance?: number;
};
export type Bounds = { minX: number; minY: number; maxX: number; maxY: number };

export type PatternPiece = PieceDraft & {
  seamPath: string;
  cutPath: string;
  /** Cut line as a polygon (cm), same order as the flattened seam outline. */
  cutPoints: Point[];
  allowance: number;
  bounds: Bounds;
  /** Canvas position (cm) of the piece's top-left cut corner. */
  origin: Point;
};

export type BodiceBlock = {
  chestHalf: number;
  waistHalf: number;
  hemHalf: number;
  neckWidth: number;
  shoulderLength: number;
  shoulderDrop: number;
  armholeDepth: number;
  waistLevel: number;
  length: number;
  frontNeckDepth: number;
  backNeckDepth: number;
  dropShoulder: number;
  /** How far (cm, along the shoulder) an open neckline moves the neck point toward the shoulder tip; 0 for crew and V. */
  neckOpen: number;
};

export type DraftedPattern = {
  pieces: PatternPiece[];
  width: number;
  height: number;
  armholeLength: number;
  sleeveCapLength: number;
  /** Cap length (cm) meant to be gathered into the armhole (a puff sleeve), not counted as ease; absent = none. */ capGather?: number;
  necklineLength: number;
  /** Rib neckband length before it is stretched into the neckline (cm). */ neckbandLength: number;
  /** Largest length difference (cm) between front and back seams sewn together (shoulders, sides). */ seamMismatch: number;
};
export type SewingStep = { title: string; detail: string };
export type PromptTag = { field: "fit" | "neckline" | "sleeve" | "length" | "knit" | MeasurementKey; value?: string | number };

export type YardageEstimate = {
  fabricWidthCm: number;
  /** How the fabric is folded for the layout measured: in half lengthwise, or both selvedges to the centre. */
  layout: "halfFold" | "centreFolds";
  lengthCm: number;
  yards: number;
  meters: number;
  /** Length (cm) added so a matched print can be laid on every piece (D-72), included in `lengthCm`; absent = none. */
  printExtraCm?: number;
  /** What else to buy for the trims added (D-64): straps, elastic, zips; absent = nothing. */ alsoNeeded?: import("./trimNotion").TrimNotion[];
  /** Pieces cut in another colour (D-80) and the cloth each needs, left out of `lengthCm`; absent = every piece from the one cloth. */ contrast?: import("./prints").ContrastCloth[];
};

export type PresetSlug = "relaxed-crew-tee" | "slim-v-neck" | "oversized-long-sleeve";

/** Text (label, description) lives in the dictionaries under studio.presets[slug]. */
export type StylePreset = { slug: PresetSlug; spec: GarmentSpec };

/** Who the tee is for: decides which body measurements the studio asks for and where they are taken. */
export type Wearer = "woman" | "man";

/** Saved answer from the measurement dialog. `wearer` is null when the dialog was skipped. */
export type BodyProfile = { wearer: Wearer | null };

/** One question in the measurement dialog; `id` picks its label and "where to measure" text. */
export type WizardFieldId = "bust" | "chest" | "waistWoman" | "waistMan" | "hip" | "seat" | "length" | "sleeveShort" | "sleeveLong" | "sleeveDeel" | "shoulderWidth";
export type WizardField = { id: WizardFieldId; key: MeasurementKey; min: number; max: number };
