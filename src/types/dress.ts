import type { z } from "zod";
import type { dressMeasurementsSchema } from "@/lib/dress/schema/dressMeasurementsSchema";
import type { OutlineSegment, Point } from "@/types/pattern";

/** A full measurement profile, in mm (SPEC §6.2). */
export type DressMeasurements = z.infer<typeof dressMeasurementsSchema>;

/** The inputs the ALD bodice blocks (close p.16, easy p.18) need (docs/drafting/bodice-block.md §1), in mm. */
export type BodiceBlockInput = Pick<
  DressMeasurements,
  "bust" | "shoulder" | "napeToWaist" | "backWidth" | "waistToHip" | "dart" | "armscyeDepth" | "chest" | "neck"
>;

/** Size groups by bust (docs/drafting/measurements.md §4). */
export type SizeGroup = "s6_8" | "s10_14" | "s16_20" | "s22_26";

/** Construction points keyed by the book's number ("11") or a guide name ("guide14"). */
export type DraftPoints = Record<string, Point>;

export type Dart = {
  id: "back_shoulder" | "bust" | "back_waist" | "front_waist" | "skirt_back_cb" | "skirt_back_side" | "skirt_front";
  apex: Point;
  legA: Point;
  legB: Point;
};

export type BlockPieceId = "back" | "front";

export type BlockPiece = {
  id: BlockPieceId;
  start: Point;
  /** Nett seam line (blocks have no seam allowance). */
  outline: OutlineSegment[];
  darts: Dart[];
  grainline: { from: Point; to: Point };
};

export type ConstructionLine = { from: Point; to: Point };

export type DraftedBlock = {
  /** Stable ID prefix, e.g. "bodice.close" → point "bodice.close.11". */
  blockId: "bodice.close" | "bodice.easy";
  points: DraftPoints;
  pieces: BlockPiece[];
  constructionLines: ConstructionLine[];
  parts: BodiceParts;
};

export type ValidationCheck = "closed_outline" | "dart_legs";

export type ValidationResult = {
  check: ValidationCheck;
  severity: "error" | "warning";
  pieceId: BlockPieceId;
  passed: boolean;
  /** The measured difference, for checks that measure something (e.g. dart leg difference). */
  measured_mm?: number;
};

/** A size-chart row (docs/drafting/measurements.md §2): every measurement except height and the optional ones. */
export type ChartMeasurements = Omit<DressMeasurements, "height" | "highHip" | "napeToBustPoint" | "elbow">;

/** SPEC §6.1 fit; selects the block and ease preset (SPEC §7.3). */
export type DressFit = "fitted" | "semi_fitted" | "relaxed";

/**
 * The named parts of a bodice block that modules (waist shaping, sleeveless, …) work on, so they don't
 * depend on each block's own point numbers. Armhole "via" points are in sewing order:
 * back = shoulder → via → side, front = side → via → shoulder.
 */
export type BodiceParts = {
  nape: Point;
  backNeckPoint: Point;
  backShoulderDart: Dart | null;
  backShoulderPoint: Point;
  backArmholeVia: Point[];
  /** Underarm point on the side seam, shared by back and front until a module splits it. */
  backSideScye: Point;
  frontSideScye: Point;
  frontArmholeVia: Point[];
  frontShoulderPoint: Point;
  /** legA = front neck point, legB = far leg on the shoulder. */
  bustDart: Dart;
  cfNeck: Point;
  cbWaist: Point;
  cfWaist: Point;
  cbHip: Point;
  cfHip: Point;
  /** x of the back / front waist dart lines. */
  backDartX: number;
  frontDartX: number;
  /** Size group, used by size-dependent modules. */
  sizeGroup: SizeGroup;
};
