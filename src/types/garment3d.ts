import type { BufferGeometry, Vector3 } from "three";
import type { ClothFit } from "./drape";
import type { ClothPieceId } from "./freePiece";

/** What is shown: a dress form's bare `torso`, with its upper arms (`shoulders`) or whole arms (`full`); or the garment alone (`none`). */
export type MannequinDisplay = "torso" | "shoulders" | "full" | "none";
/** How the mannequin stands: arms hanging (`relaxed` a little out, `a_pose` well out), on the hips, crossed, or mid-stride. */
export type MannequinPose = "relaxed" | "a_pose" | "hands_on_hips" | "crossed" | "walking";
/**
 * Which fit map colours the garment: stretch across the grain, nearness to the fabric's lock-up stretch, pressure on the body,
 * the largest stretch any way (strain) or the largest tension in the cloth (stress).
 */
export type FitMap = "stretch" | "limit" | "pressure" | "strain" | "stress";
/**
 * The fit maps' values at one spot of the cloth: stretch and strain (0.05 is 5%), share of the fabric's limit (1 at it),
 * pressure (Pa) and stress (N/m).
 */
export type FitReading = Record<FitMap, number>;
/** A tailor's dress form on a stand, or an anatomical body (head, arms and legs). */
export type MannequinKind = "form" | "body";
export type MannequinGender = "female" | "male";
/** The figure the garment is fitted on: it shapes the body the cloth drapes over. */
export type Figure = { kind: MannequinKind; gender: MannequinGender };
/**
 * What a whole body looks like: a showroom mannequin in gloss black or a shop mannequin, both with a plain egg for a head; a white
 * sculpture or polished metal with a person's own face; or a person with skin and hair. Cloth falls the same on all of them.
 */
export type MannequinLook = "gloss" | "shop" | "sculpted" | "chrome" | "natural";
/** The avatar's own girths (cm), apart from any garment's size. */
export type AvatarGirths = { bust: number; waist: number; hip: number };
/**
 * An avatar's detail measurements (cm), as CLO's avatar editor has them: each one set is kept; each one left out follows the body's
 * usual shape for its height and girths. Where each is taken: `measureDetails`, `measureUpperArm`.
 */
export type AvatarDetail = "inseam" | "backLength" | "shoulder" | "armLength" | "neck" | "upperArm" | "thigh";
/** What a tape reads on a finished avatar (cm): its height and girths and every detail measurement, set or not. */
export type AvatarMeasures = { height: number; bust: number; waist: number; hip: number } & Record<AvatarDetail, number>;
/**
 * Everything the user picks about the mannequin. A whole body may have its own height (cm), else what its size gives. With `girths`
 * the avatar has a size of its own; without, it is made to the garment's measurements (the drape tests do this).
 */
export type MannequinSettings = Figure & {
  display: MannequinDisplay; pose: MannequinPose; height?: number; girths?: AvatarGirths; details?: Partial<Record<AvatarDetail, number>>;
  /** Build at the same measurements, MakeHuman's muscle control: 0 soft … 1 athletic; 0.5 (average) when missing. */
  muscle?: number;
  /** How much harder (×, 0.25 … 3) the avatar's surface grips cloth than usual (CLO's avatar friction, plan J4); 1 when missing. */
  friction?: number;
  /** Each arm posed by hand (CLO's joint posing), in place of the pose's arms; a body's legs keep the pose unless `legPose` is set. */
  armPose?: { left: ArmAngles; right: ArmAngles };
  /** Each leg of a whole body posed by hand (plan E1), in place of the pose's legs (a walking stride included). */
  legPose?: { left: LegAngles; right: LegAngles };
};

/** A leg's pose (degrees): the thigh swung forward (+) or back (−) from the hip, spread out to the side, and the knee bent. */
export type LegAngles = { hip: number; spread: number; knee: number };

/** An arm's pose (degrees): raised out from hanging straight down, swung forward (+) or back (−), and bent at the elbow. */
export type ArmAngles = { raise: number; swing: number; elbow: number };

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
  pieceId: ClothPieceId;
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

/** What the 3D window shows (CLO's 3D Garment › Display; render only, never the simulation): the pieces' outlines on the cloth, the
 * seams where they are sewn, the cloth's triangles, the avatar, and the garment see-through (X-ray). */
export type GarmentDisplay = { outlines: boolean; seams: boolean; mesh: boolean; avatar: boolean; xray: boolean };
