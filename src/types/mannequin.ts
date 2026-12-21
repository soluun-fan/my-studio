import type { WornCloth } from "./drape";
import type { Vector3 } from "three";
import type { BodyLandmarks, BodyModel, BodyRegion } from "./body";
import type { ArmRig, AvatarMeasures, MannequinSettings } from "./garment3d";
import type { Measurements } from "./pattern";

/**
 * Everything a mannequin's shape depends on: the body's measurements (and the garment's length, for a form's bottom). `hasHood`
 * (D-58): cloth meets the head too, so a hood rests on it; every other garment meets the body only up to just above the neck.
 */
export type MannequinRequest = { measurements: Measurements; mannequin: MannequinSettings; hasHood?: true };

/** A closed triangle surface (metres, y up, facing +z) and the body part each point belongs to. */
export type Surface = { positions: Float64Array; triangles: Uint32Array; parts: BodyRegion[] };

/** The body model fitted to measurements and stood in the studio: feet on the floor, the side of its neck at the garment's neck point. */
export type FittedBody = {
  model: BodyModel;
  positions: Float64Array;
  landmarks: BodyLandmarks;
  /** What a tape reads on it (before a mannequin is smoothed and padded, which keeps its girths). */
  measures: AvatarMeasures;
  /** Centre of a skeleton joint, by the name of the bone that starts there. */
  joint: (bone: string) => Vector3;
};

/** A cut-off end (a form's neck or bottom): where its wooden cap goes. */
export type CutEnd = { x: number; y: number; z: number; halfWidth: number; halfDepth: number };

/** A surface only ever drawn, as plain numbers. Of a patch that lies on another surface only the first `shown` entries of the index are drawn: the rest lets its edge take the light like what it lies on. */
export type DrawnSurface = { position: number[]; index: number[]; shown: number };

/**
 * The heads a body can be shown with, none of which cloth ever meets: the person's own face, with eyeballs, or a shop mannequin's smooth
 * egg. `bodyIndexCount`: how much of the mannequin's own index is the body below its neck (the rest closes it for the cloth).
 */
export type MannequinHeads = { bodyIndexCount: number; face: DrawnSurface; egg: DrawnSurface; eyes: { centres: [number, number, number][]; radius: number } };

/**
 * A finished mannequin: the surface that is both drawn and draped on, its arms' joints for arranging sleeves, and the floor (m) cloth
 * lies on: 0, unless a whole body of its own height stands higher or lower.
 */
export type Mannequin = { surface: Surface; arms: ArmRig[]; landmarks: BodyLandmarks; measures: AvatarMeasures; neckEnd: CutEnd | null; bottomEnd: CutEnd | null; heads: MannequinHeads | null; floorY: number };

/** An arm's joints as plain numbers (x, y, z). */
export type ArmJoints = Pick<ArmRig, "side" | "radii"> & Record<"joint" | "elbow" | "wrist" | "hand", [number, number, number]>;

/** A mannequin as sent to the browser: to draw it, and to dress it there (the body part of each point as an index into `regions`, arms, landmarks). */
export type MannequinMesh = {
  position: number[];
  index: number[];
  neckEnd: CutEnd | null;
  bottomEnd: CutEnd | null;
  heads: MannequinHeads | null;
  regions: BodyRegion[];
  region: number[];
  arms: ArmJoints[];
  landmarks: BodyLandmarks;
  measures: AvatarMeasures;
  floorY: number;
};

/**
 * Signed distance (m, negative inside) to a surface on a grid of cubes: what cloth collides with. Outside a thin band
 * round the surface the value is simply `FAR`.
 */
export type DistanceField = { origin: [number, number, number]; size: [number, number, number]; cell: number; values: Float32Array };

/** A mannequin ready to be dressed: what cloth falls on (`field`), and the same body with its arms taken off (`trunk`), which trunk pieces meet while they are sewn round it. */
/** `worn`: finished cloth of garments already on the mannequin, which this one goes on over. */
/**
 * `stride`: a walking body's trunk as its legs go from standing to mid-stride, in equal steps. Garments are laid round it and sewn
 * `standing` (that surface), then the legs move.
 */
export type DressingForm = { mannequin: Mannequin; field: DistanceField; trunk: DistanceField; stride?: DistanceField[]; standing?: Surface; worn?: WornCloth };
