import type { BufferGeometry, Vector3 } from "three";
import type { FabricPreset } from "./fabric";

/** Regular periodic surface: the last column wraps to the first. All distances are metres. */
export type ClothPatch = {
  start: number;
  rows: number;
  columns: number;
};
export type ClothConstraint = { a: number; b: number; rest: number; compliance: number; lambda: number; unilateral?: boolean };
export type ClothBinding = { ids: number[]; weights: number[] };
/**
 * A tapered capsule (m): limb segment from a to b with radius ra at a and rb at b. Below `besideBodyY` the limb hangs
 * beside the body, so bodice cloth there belongs between limb and body.
 */
export type ClothLimb = { ax: number; ay: number; az: number; bx: number; by: number; bz: number; ra: number; rb: number; besideBodyY: number };
export type ClothState = {
  positions: Float64Array;
  previous: Float64Array;
  rest: Float64Array;
  inverseMass: Float64Array;
  constraints: ClothConstraint[];
  fabric: FabricPreset;
  attachments: { vertex: number; binding: ClothBinding }[];
  bodyPatch?: ClothPatch;
  sleevePatches?: ClothPatch[];
  /** Mannequin arms the cloth rests on and never passes through. */
  limbs?: ClothLimb[];
};
export type ClothSurface = {
  geometry: BufferGeometry;
  bindings: ClothBinding[];
  rest: Float32Array;
  stitches: Vector3[][];
  stitchRest: Vector3[][];
  stitchBindings: ClothBinding[][];
  isSleeve: boolean;
  supportVertexCount: number;
};
