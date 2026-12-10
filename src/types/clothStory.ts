/**
 * Landing-page cloth story (presentation only, never a sewing simulation). Pattern space is the deel draft's own:
 * mm, A = (0, 0), u to the sleeve (mirrored for the other side), v down the front (v < 0 = back, above the shoulder fold).
 */

/** Where the cloth is at one moment of the story; every field is derived from scroll progress. */
export type ClothState = {
  /** Shoulder fold angle (rad, 0 flat, π back fully behind the front) and its curl radius (mm). */
  shoulder: number;
  shoulderRadius: number;
  /** Centre fold angle (rad) and curl radius (mm): the left half turns behind the right. */
  centre: number;
  centreRadius: number;
  /** Wind ripple amplitude (mm) on the loose cloth. */
  ripple: number;
  /** 0 flat, 1 front and back stand apart round an imagined body (display only). */
  inflate: number;
  /** Chalk drawing of the quarter block, 0..1, and its opacity. */
  draw: number;
  chalk: number;
  /** The cut running round the outline, 0..1; the offcut falling away, 0..1. */
  cut: number;
  fall: number;
  /** Dye wave from the neck outwards, 0..1. */
  dye: number;
  /** Seams, энгэр trim and collar, 0..1; the rod the deel hangs on, 0..1. */
  trim: number;
  rod: number;
  /** The two fold lines marked on the loose cloth, 0..1. */
  folds: number;
  /** Whole-cloth rotation (rad): tilt while loose, turn once finished. */
  tilt: [number, number, number];
  spin: number;
  camera: { position: [number, number, number]; target: [number, number, number] };
};

/** Pattern-space line drawn on the cloth, with the body depth at each point (for the inflated garment). */
export type ClothLine = { points: { u: number; v: number; depth: number }[]; closed: boolean };

/** The cloth grid shared by the garment, the offcut and every line drawn on it. */
export type ClothBase = {
  /** Pattern coordinates (u, v) per vertex, mm. */
  pattern: Float32Array;
  /** Display depth per vertex (mm): how far front and back stand off each other when inflated. */
  depth: Float32Array;
  /** All triangles (for normals), those that keep any garment (inside) and those that keep any offcut. */
  all: Uint32Array;
  garment: Uint32Array;
  offcut: Uint32Array;
  /** Grid rectangle in mm: min u, min v, width, height. */
  bounds: [number, number, number, number];
};

/** The story's live frame, shared by everything in the 3D scene (a ref, written once per frame by the director). */
export type StoryFrame = {
  /** Smoothed scroll progress 0..1 and the cloth state at it. */
  progress: number;
  state: ClothState;
  /** Seconds of wind; extra turn (rad) once finished; whether the cloth moved this frame. */
  time: number;
  idle: number;
  changed: boolean;
};

export type StoryLineKind = "fold" | "chalk" | "cut" | "seam" | "trim";

export type StoryLine = ClothLine & { kind: StoryLineKind };

export type DeelColourway = { id: "red" | "royal" | "ivory" | "green" | "night"; silk: string; lining: string; swatch: string };

export type DisplayedDeel = { colourway: DeelColourway["id"]; position: [number, number, number]; yaw: number; phase: number };

export type DisplayFraming = { position: [number, number, number]; target: [number, number, number]; shift: number; lift: number; fitAspect: number };
