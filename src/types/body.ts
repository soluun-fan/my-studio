export type BodyRegion = "torso" | "neck" | "head" | "armLeft" | "armRight" | "legLeft" | "legRight";

/** One shape target: sparse point offsets (int16, × `deltaUnit` metres). */
export type BodyTarget = { indices: Uint16Array; deltas: Int16Array };

/**
 * The baked MakeHuman body of one gender (CC0, `scripts/body/bakeBody.mjs`): the base shape in metres (facing +z, y up,
 * relaxed A-pose), its triangles, and the shape targets that blend into it by name.
 */
export type BodyModel = {
  gender: "female" | "male";
  /** Body points then joint-marker points; only the first `bodyVertexCount` belong to the surface. */
  vertexCount: number;
  bodyVertexCount: number;
  base: Float32Array;
  triangles: Uint16Array;
  /** Body part of each surface point, an index into `regions`. */
  region: Uint8Array;
  regions: BodyRegion[];
  /** Four strongest bones per surface point and their weights (0–255, summing to about 255). */
  boneIndex: Uint8Array;
  boneWeight: Uint8Array;
  bones: { name: string; parent: string; head: string | null; tail: string | null }[];
  /** First point of each joint marker (8 points each), by marker name. */
  joints: Record<string, number>;
  deltaUnit: number;
  targets: Map<string, BodyTarget>;
};

/** How much of each target to add (−1 … 1 for paired "decr/incr" targets, 0 … 1 otherwise). */
export type TargetWeights = Record<string, number>;

/** A horizontal cut through the body: closed loops of (x, z) points. */
export type BodySection = { y: number; loops: Float64Array[] };

/** Body measurements (cm), taken as ISO 8559-1 does: horizontal girths, the tape spanning hollows. */
export type BodyMeasurements = { height: number; bust: number; waist: number; hip: number };

/** Where each measurement was taken (heights in m above the floor), the armpit (the top of the bust search) and the crotch. */
export type BodyLandmarks = { floorY: number; armpitY: number; bustY: number; waistY: number; hipY: number; crotchY: number };

/**
 * Shape controls before measurement fitting (MakeHuman's macro scale, 0 … 1 with 0.5 average): muscle, weight and
 * height; then each measurement target's weight (−1 … 1) by name, e.g. "torso/measure-waist-circ".
 */
export type BodyShape = { muscle: number; weight: number; height: number; measures: Record<string, number> };
