/** A body point found in a photo, in the photo's pixels, and how sure the pose model is that it can be seen (0–1). */
export type PhotoPoint = { x: number; y: number; visibility: number };

/** The body points a photo's lengths are measured against ("L" is the person's left: the photo's right in a front view). */
export type PhotoPoseName =
  | "shoulderL" | "shoulderR" | "elbowL" | "elbowR" | "wristL" | "wristR" | "hipL" | "hipR" | "kneeL" | "kneeR" | "ankleL" | "ankleR";
export type PhotoPose = Record<PhotoPoseName, PhotoPoint>;

/** Rungs of the ladder a hem is measured on: the same joints in the photo and on the wearer's own body, top to bottom. */
export type LadderRung = "shoulder" | "hipJoint" | "knee" | "ankle";
/** Heights of the rungs: pixels down the photo, or metres up the studio's figure. A rung the photo does not show is missing. */
export type Ladder = Partial<Record<LadderRung, number>>;

/** Where a hem lies on the body, without units: `share` of the way from `rung` to the next rung down. `isFloor`: below the ankles. */
export type HemPosition = { rung: LadderRung; share: number; isFloor?: true };

/** Why a photo's lengths could not be measured (the reading's named lengths are used instead). */
export type QualityReason = "not_worn" | "not_front" | "unseen_body" | "leaning" | "turned" | "hem_cut_off" | "hem_unseen";

/** What the photo says about lengths, before the wearer's body turns it into centimetres. */
export type PhotoMeasures = { hem: HemPosition | null; sleeveAt: number | null; quality: QualityReason | null };

/** A picture's pixels (RGBA rows), as a canvas gives them. */
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/** A colour without its brightness (chromaticity: shares of red and green) and its brightness (sum of the channels). */
export type Chroma = { red: number; green: number; sum: number };

/** The garment's own colour sampled on the torso, and how far a pixel's hue may be from it and still be the garment. */
export type Swatch = { reference: Chroma; tolerance: number };

/**
 * What a photo's pixels show, in its pixels: the hem's height and where the sleeve ends on the arm (0 shoulder, 1 elbow, 2 wrist),
 * and the garment's shape from the clothes mask (null without one).
 */
export type PhotoScan = { hemY: number | null; sleeveAt: number | null; shape: GarmentShape | null };

/** What the studio's photo review lists: the style and length choices a photo reading made. */
export type ReviewField = "fit" | "neckline" | "skirt" | "sleeve" | "length" | "fabric" | "print";
/** Where a choice came from: measured on the body in the photo, seen by the AI, estimated from the garment type, or guessed (not visible). */
export type ReviewNote = "measured" | "detected" | "estimated" | "guessed";
export type PhotoReviewItem = { field: ReviewField; confidence: "high" | "medium" | "low"; note: ReviewNote };
/**
 * What the garment's measured shape (`GarmentShape`) suggests for its fit and, on a dress or skirt, its skirt: shown in the review
 * beside the AI's choice, never applied (the borders are provisional until calibrated on renders, `shapeHints`).
 */
export type ShapeHints = { fit: "slim" | "regular" | "oversized" | null; skirt: "straight" | "flared" | null };
/**
 * The reading behind a studio opened from a photo, kept in the tab beside the photo. `isPersonFound`: someone wears the garment.
 * `shape` and `hints`: the garment's shape measured from the clothes mask and what it suggests, when the mask could be read.
 */
export type PhotoReview = { items: PhotoReviewItem[]; quality: QualityReason | null; isPersonFound: boolean; shape?: GarmentShape; hints?: ShapeHints };

/** Pixel columns a hem is followed in (x0–x1, from row `top` down). */
export type ScanColumn = { x0: number; x1: number; top: number };
/** Where in a photo the garment is sampled (`band`, a box in pixels) and the columns its hem is followed down. */
export type ScanRegions = { band: { x0: number; x1: number; y0: number; y1: number }; columns: ScanColumn[] };

/** What the clothes segmenter says each pixel of the sampled picture is, row by row: `GARMENT_MASK` values (`garmentMaskValues`) (0 other, 1 garment, 2 bare skin). */
export type GarmentMask = { width: number; height: number; pixels: Uint8Array };

/**
 * The garment's shape in a photo as body proportions, never cm: widths at the chest, waist and just above the hem as shares of the
 * shoulder width (shoulder joint to shoulder joint), and the neckline's depth below the shoulder line (share of shoulder to hip
 * joint) and its width (share of the shoulder width). Each is null where the mask does not show it.
 */
export type GarmentShape = { chest: number | null; waist: number | null; hem: number | null; neckDepth: number | null; neckWidth: number | null };
