import type { ClothFit } from "./drape";
import type { BufferGeometry, Vector3 } from "three";
import type { PieceId } from "./pattern";

/** What is shown: a dress form's bare `torso`, with its upper arms (`shoulders`) or whole arms (`full`); or the garment alone (`none`). */
export type MannequinDisplay = "torso" | "shoulders" | "full" | "none";
/** How the mannequin stands: arms hanging (`relaxed` a little out, `a_pose` well out), on the hips, crossed, or mid-stride. */
export type MannequinPose = "relaxed" | "a_pose" | "hands_on_hips" | "crossed" | "walking";
/** Which fit map colours the garment: stretch across the grain, nearness to the fabric's lock-up stretch, or pressure on the body. */
export type FitMap = "stretch" | "limit" | "pressure";
/** The fit maps' values at one spot of the cloth: stretch (0.05 is 5%), share of the fabric's limit (1 at it) and pressure (Pa). */
export type FitReading = { stretch: number; limit: number; pressure: number };
/** A tailor's dress form on a stand, or an anatomical body (head, arms and legs). */
export type MannequinKind = "form" | "body";
export type MannequinGender = "female" | "male";
/** The figure the garment is fitted on: it shapes the body the cloth drapes over. */
export type Figure = { kind: MannequinKind; gender: MannequinGender };
/**
 * What a whole body looks like: a shop mannequin with a plain egg for a head, a white sculpture or polished metal with a person's own
 * face, or a person with skin and hair. Cloth falls the same on all of them.
 */
export type MannequinLook = "shop" | "sculpted" | "chrome" | "natural";
/** The avatar's own girths (cm), apart from any garment's size. */
export type AvatarGirths = { bust: number; waist: number; hip: number };
/** Proportion dials of an avatar (−1 … 1, 0 the body model's usual): each moves one body part while height and girths stay as set. */
export type AvatarDial = "shoulders" | "cup" | "torsoLength" | "armLength" | "legLength" | "neck" | "seat";
/**
 * Everything the user picks about the mannequin. A whole body may have its own height and upper-arm girth (cm), else what its size
 * gives. With `girths` the avatar has a size of its own; without, it is made to the garment's measurements (the drape tests do this).
 */
export type MannequinSettings = Figure & {
  display: MannequinDisplay; pose: MannequinPose; height?: number; upperArm?: number; girths?: AvatarGirths; dials?: Partial<Record<AvatarDial, number>>;
};

/** One mannequin arm (m): ball joint inside the shoulder, elbow, wrist, knuckles, and limb radii. */
export type ArmRig = {
  side: 1 | -1;
  joint: Vector3;
  elbow: Vector3;
  wrist: Vector3;
  hand: Vector3;
  radii: { deltoid: number; bicep: number; elbow: number; forearm: number; wrist: number };
};

/**
 * What the camera needs to frame a garment (world m): the height of its top, its bottom and the patch its fabric close-up
 * shows, how much of the mannequin above it belongs in the picture, and how wide it is.
 */
export type ViewerFrame = { topY: number; bottomY: number; detailY: number; headroom: number; width: number };

export type ViewMode = "3d" | "pattern" | "split";

export type CameraView = "front" | "side" | "back" | "detail";

/** Pattern outline drawn on a flat (exploded) piece: dashed seam line or solid cut line. */
export type PatternLine = { points: Vector3[]; isCut: boolean };

/** One piece of the 3D garment as drawn: sewn shape in `position`, the flat 2D pattern in morph target 0. */
export type GarmentPart = {
  key: string;
  pieceId: PieceId;
  geometry: BufferGeometry;
  /** Where the part moves to (m) in the exploded view, while it unfolds flat. */
  offset: [number, number, number];
  /** Topstitching, shown while sewn. */
  stitches: Vector3[][];
  /** Seam and cut lines of the pattern, shown on the flat piece. */
  patternLines: PatternLine[];
  finish: "fabric" | "band";
  /** How tight the cloth is at each point (0 … 1). */
  tightness: number[];
  /** The fit maps' values at each point, when the server measured them. */
  fit?: ClothFit;
};
