import type { Point } from "./pattern";

/** Two stitch lines inside one piece, matched from start to start. The intake remains cloth. */
export type GarmentDart = {
  name: string;
  a: Point[];
  b: Point[];
  /** Signed crease angle (radians) along the middle of the intake; positive folds towards the face. */
  angle: number;
};

/** A pressed fold inside a piece, including the opposing folds of a pleat. */
export type GarmentFold = {
  name: string;
  points: Point[];
  angle: number;
  /** Crease bending rigidity in N·m. */
  rigidity: number;
  /** How hard the cloth is pushed to the angle, 0–100 (as `SeamFold.strength`); absent: the crease's own rigidity alone. */
  strength?: number;
};

/**
 * How the cloth turns over a seam: `angleDeg` 0–360 between the two pieces, 180 lying flat, below 180 folding towards
 * the garment's face, above it away from it; `strength` 0–100, how hard it is pushed there (0 leaves the seam free).
 */
export type SeamFold = { angleDeg: number; strength: number };

/** Reinforcement across a band's width in pattern x: a woven stay holds gathered cloth to its cut length. */
export type BandStay = { stiffness: number; stretchLimit: number };

/** Sampled internal lines, using indices into boundary followed by these additional points. */
export type InternalMesh = { points: Point[]; segments: [number, number][] };

/**
 * A hinge edge (a, b) with its own rest angle (radians, positive towards the face). `rigidity` replaces the fabric's
 * (N·m) when given; `strength` multiplies the hinge's stiffness (1 when absent).
 */
export type MeshFold = { a: number; b: number; angle: number; rigidity?: number; strength?: number };

/** Inextensible stay segments keep both their material length and their freedom to bend. */
export type StayLengths = { a: Uint32Array; b: Uint32Array; rest: Float64Array; limit: Float64Array };
