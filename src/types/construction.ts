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
};

/** Reinforcement across a band's width in pattern x: a woven stay holds gathered cloth to its cut length. */
export type BandStay = { stiffness: number; stretchLimit: number };

/** Sampled internal lines, using indices into boundary followed by these additional points. */
export type InternalMesh = { points: Point[]; segments: [number, number][] };

/** A crease between particles a and b: rest `angle`, and either its own `rigidity` (N·m) or `strength` times the cloth's. */
export type MeshFold = { a: number; b: number; angle: number; rigidity?: number; strength?: number };

/** Inextensible stay segments keep both their material length and their freedom to bend. */
export type StayLengths = { a: Uint32Array; b: Uint32Array; rest: Float64Array; limit: Float64Array };
