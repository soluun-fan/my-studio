import type { ADDED_PART_VALUES } from "@/lib/ai/addedPartValues";
import type { AddedPartId } from "./addedPart";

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
/** `top`: where a skirt's or trousers' waistband top lies on the body, when the photo shows it (they sit low or high, not always at the waist). */
export type PhotoMeasures = { hem: HemPosition | null; sleeveAt: number | null; quality: QualityReason | null; fit?: import("./style").Fit | null; top?: HemPosition | null };

/** A picture's pixels (RGBA rows), as a canvas gives them. */
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/**
 * Which pixels of a (sampled) photo are clothes, by MediaPipe's multiclass selfie segmenter: 1 clothes, 0 anything else.
 * `isFigure`: 1 for anything that is not background (clothes, skin, hair, things worn or held).
 */
export type ClothesMask = { isClothes: Uint8Array; isFigure?: Uint8Array; width: number; height: number };

/** A colour without its brightness (chromaticity: shares of red and green) and its brightness (sum of the channels). */
export type Chroma = { red: number; green: number; sum: number };

/** The garment's own colour sampled on the torso, and how far a pixel's hue may be from it and still be the garment. */
export type Swatch = { reference: Chroma; tolerance: number };

/**
 * What a photo's pixels show, in its pixels: the hem's height and where the sleeve ends on the arm (0 shoulder, 1 elbow, 2 wrist);
 * with the clothes mask also `fitWidth`, the garment's width across the waist over the shoulders' (`maskFitWidth`).
 */
/** `beltHex`, `trimHex`, `cuffHex`: a belt's, a contrast edging's and a contrast cuff's colours, when the clothes mask showed them (null: none, or unsure). */
export type PhotoScan = { hemY: number | null; sleeveAt: number | null; fitWidth?: FitWidth | null; topY?: number | null; beltHex?: string | null; /** A second colour on the belt (stripes, embroidery). */ beltAccentHex?: string | null; trimHex?: string | null; cuffHex?: string | null; /** What is worn below a top: its colour (`maskLowerColour`). */ lowerHex?: string | null };

/** A garment's width round the body over the shoulders'. `isAtLeast`: its sleeves hang against it on both sides, so it may be wider. */
export type FitWidth = { ratio: number; isAtLeast: boolean };

/** A point on a photo as shares (0–1) of its width and height, so it holds at any size the photo is shown. */
export type PhotoShare = { x: number; y: number };
/**
 * What the review draws on the photo for the user to drag (photo plan, review card 3), in shares of the photo: the body's ladder,
 * one arm (shoulder, elbow, wrist), the hem found and where the sleeve ends on that arm (0 shoulder, 1 elbow, 2 wrist).
 */
export type PhotoGuides = { ladder: Ladder; arm: PhotoShare[]; hemY: number | null; sleeveAt: number | null };

/** What the studio's photo review lists: the style and length choices a photo reading made. */
export type ReviewField = "fit" | "neckline" | "skirt" | "sleeve" | "length" | "fabric" | "print" | "belt" | "trim" | "buttons" | "cuff" | "trimWidth" | "sashPattern" | "beltKind" | "lower" | "motif";
/** Where a choice came from: measured on the body in the photo, seen by the AI, estimated from the garment type, guessed (not visible), or split (two readings disagreed). */
export type ReviewNote = "measured" | "detected" | "estimated" | "guessed" | "split";
/** `other`: what the second reading chose where the two disagreed, asked as "this or that?" (`photoDoubts`). */
export type PhotoReviewItem = { field: ReviewField; confidence: "high" | "medium" | "low"; note: ReviewNote; other?: string | number };
/** The reading behind a studio opened from a photo, kept in the tab beside the photo. `isPersonFound`: someone wears the garment. */
export type PhotoReview = { items: PhotoReviewItem[]; quality: QualityReason | null; isPersonFound: boolean; guides?: PhotoGuides;
  /** What was put on below the top (coverage audit item 1). */ lower?: import("./photoLower").LowerKind;
  /** The sewn-on parts made from the photo, and how sure the reader was of each. */ parts?: { id: AddedPartId; confidence: PhotoReviewItem["confidence"] }[];
  /** Parts the photo showed that this garment has no place for. */ leftOut?: (typeof ADDED_PART_VALUES.name)[number][];
  /** The wearer's joints and the garment's top and hem, so a decoration boxed on the photo is found on the garment (D-82). */ body?: import("./photoDecoration").DecorationFrame;
  /** The garment as the reader named it in everyday words, made as the nearest drafted garment (D-87). */ garmentType?: import("./garmentType").GarmentType;
};

/** Pixel columns a hem is followed in (x0–x1, from row `top` down). */
export type ScanColumn = { x0: number; x1: number; top: number };
/** Where in a photo the garment is sampled (`band`, a box in pixels) and the columns its hem is followed down. */
export type ScanRegions = { band: { x0: number; x1: number; y0: number; y1: number }; columns: ScanColumn[] };
