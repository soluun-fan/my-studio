import type { DeelInput } from "./deel";

/** What the studio drafts. A spec without `kind` is a tee. The deel is drafted by its own engine (src/lib/deel) from `deel`. */
export type GarmentKind = "tee" | "dress" | "skirt" | "pants" | "deel";
export type Fit = "slim" | "regular" | "oversized";
export type Neckline = "crew" | "vneck";
export type SeamAllowance = 1 | 1.5;

export type MeasurementKey = "chest" | "waist" | "hip" | "length" | "sleeve";

export type Measurements = Record<MeasurementKey, number>;

export type StyleOptions = {
  fit: Fit;
  neckline: Neckline;
  seamAllowance: SeamAllowance;
};

export type GarmentSpec = {
  kind?: GarmentKind;
  measurements: Measurements;
  style: StyleOptions;
  /** The deel's own measurements and choices (cm); only for kind "deel". */
  deel?: DeelInput;
};

export type Point = { x: number; y: number };

/** One edge of a pattern outline, drawn along the seam line (not the cut line). */
export type OutlineSegment =
  | { kind: "line"; to: Point; onFold?: boolean; isHem?: boolean }
  | { kind: "cubic"; c1: Point; c2: Point; to: Point; onFold?: boolean; isHem?: boolean };

export type Notch = { at: Point; angle: number; count: 1 | 2 };

export type DimensionKind = "quarterChest" | "length" | "shoulder" | "bicep" | "cap" | "bandLength" | "bandWidth" | "quarterHip" | "legWidth";

export type Dimension = { from: Point; to: Point; kind: DimensionKind; value: number; offset: number };

/** Pattern pieces, shared by the 2D pattern and the 3D garment (both sleeves map to "sleeve"). */
export type PieceId =
  | "front" | "back" | "sleeve" | "neckband" | "skirtFront" | "skirtBack" | "pantsFront" | "pantsBack" | "waistband"
  | "deelBack" | "deelOuterFront" | "deelInnerFront" | "deelSleeve" | "deelCollar";

export type PieceDraft = {
  id: PieceId;
  cut: "fold" | "pair" | "single";
  /** Extra dashed guide lines inside the piece, e.g. the neckband fold line. */
  guides?: { from: Point; to: Point }[];
  start: Point;
  outline: OutlineSegment[];
  notches: Notch[];
  grainline: { from: Point; to: Point };
  labelAt: Point;
  dimensions: Dimension[];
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
};

export type DraftedPattern = {
  pieces: PatternPiece[];
  width: number;
  height: number;
  armholeLength: number;
  sleeveCapLength: number;
  necklineLength: number;
  /** Rib neckband length before it is stretched into the neckline (cm). */
  neckbandLength: number;
  /** Largest length difference (cm) between front and back seams sewn together (shoulders, sides). */
  seamMismatch: number;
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
};

export type PresetSlug = "relaxed-crew-tee" | "slim-v-neck" | "oversized-long-sleeve";

/** Text (label, description, prompt) lives in the dictionaries under studio.presets[slug]. */
export type StylePreset = { slug: PresetSlug; spec: GarmentSpec };

/** Who the tee is for: decides which body measurements the studio asks for and where they are taken. */
export type Wearer = "woman" | "man";

/** Saved answer from the measurement dialog. `wearer` is null when the dialog was skipped. */
export type BodyProfile = { wearer: Wearer | null };

/** One question in the measurement dialog; `id` picks its label and "where to measure" text. */
export type WizardFieldId = "bust" | "chest" | "waistWoman" | "waistMan" | "hip" | "seat" | "length" | "sleeveShort" | "sleeveLong";
export type WizardField = { id: WizardFieldId; key: MeasurementKey; min: number; max: number };
