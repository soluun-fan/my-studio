import type { BufferGeometry, Vector3 } from "three";
import type { PieceId } from "./pattern";

/**
 * Torso cross-section: a = half width, b = half depth. `front` (default 1) skews the depth between the two halves:
 * the front half reaches b × front, the back half b × (2 − front), so the chest can stand forward of a flatter back.
 */
export type Ellipse = { a: number; b: number; front?: number };
/** What is shown: a dress form's bare `torso`, with arm caps (`shoulders`) or with arms (`full`); or the garment alone (`none`). */
export type MannequinDisplay = "torso" | "shoulders" | "full" | "none";
export type MannequinPose = "relaxed" | "hands_on_hips" | "crossed";
/** A tailor's dress form on a stand, or an anatomical body (head, arms and legs). */
export type MannequinKind = "form" | "body";
export type MannequinGender = "female" | "male";
/** The figure the garment is fitted on: it shapes the body the cloth drapes over. */
export type Figure = { kind: MannequinKind; gender: MannequinGender };
/** Everything the user picks about the mannequin. */
export type MannequinSettings = Figure & { display: MannequinDisplay; pose: MannequinPose };

/**
 * A smooth outward bump on the torso surface (bust, chest muscle, shoulder blade): `height` (m) at angle `theta`
 * (0 = front, +PI/2 = the body's left) and height `y`, fading over `spread` radians around the body and over `up` /
 * `down` metres above and below (a breast slopes gently above its fullest point and rounds off below it).
 */
export type Relief = { theta: number; y: number; height: number; spread: number; up: number; down: number };

/** Torso cross-sections (metres, y up). Each level is an ellipse: a = half width, b = half depth. */
export type TorsoProfile = {
  hemY: number;
  waistY: number;
  armpitY: number;
  shoulderY: number;
  neckY: number;
  hem: Ellipse;
  waist: Ellipse;
  chest: Ellipse;
  shoulder: Ellipse;
  neck: Ellipse;
  /** Radius (m) of the rounded shoulder cap, where the side of the body turns onto the shoulder slope. */
  shoulderRound: number;
  /** Dress form only: the neck column continues up to here, blended into the shoulder slope. */
  neckTopY?: number;
  /** Anatomy on top of the cross-sections (the mannequin only; garment profiles have none). */
  relief?: Relief[];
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

/** Sleeve sizes from the 2D draft (m): bicep and hem as radii, cap-top-to-hem length, cap height. */
export type SleeveDims = { topRadius: number; hemRadius: number; length: number; capHeight: number };

/**
 * Armhole on the torso surface, centred on the side seam: an ellipse in (angle, height) space.
 * halfAngle is how far (radians) it reaches toward front/back; halfHeight spans shoulder tip to underarm.
 */
export type ArmholeShape = { midY: number; halfHeight: number; halfAngle: number };

export type ViewMode = "3d" | "pattern" | "split";

export type CameraView = "front" | "side" | "back" | "detail";

/**
 * A pattern piece meshed as a row-by-column grid. `wrapped` is the piece sewn onto the body,
 * `flat` the same vertices laid out as the flat 2D pattern (true scale); `uv` in metres of fabric.
 */
export type PieceGrid = { wrapped: Vector3[][]; flat: Vector3[][]; uv: [number, number][][]; flip: boolean };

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
  /** The piece's arrangement grids: where each pattern point starts around the body, and lies flat. */
  grids?: PieceGrid[];
};
