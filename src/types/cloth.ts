import type { DistanceField } from "./mannequin";

/**
 * A tapered capsule (m): limb segment from a to b with radius ra at a and rb at b. Below `besideBodyY` the limb hangs
 * beside the body, so bodice cloth there belongs between limb and body.
 */
export type ClothLimb = { ax: number; ay: number; az: number; bx: number; by: number; bz: number; ra: number; rb: number; besideBodyY: number };

/**
 * What cloth falls on: the mannequin's surface as a distance field, and its arms as capsules, which tell bodice cloth which
 * side of an arm it belongs on. With `holdsSleeves` the capsules also hold up sleeves the mannequin has no arms for.
 */
export type ClothForm = { field: DistanceField | null; limbs: ClothLimb[]; holdsSleeves: boolean; /** Height (m) of the floor; 0 when left out. */ floorY?: number; /** Avatar friction (×, J4); 1 when left out. */ friction?: number };
