/**
 * A tapered capsule (m): limb segment from a to b with radius ra at a and rb at b. Below `besideBodyY` the limb hangs
 * beside the body, so bodice cloth there belongs between limb and body.
 */
export type ClothLimb = { ax: number; ay: number; az: number; bx: number; by: number; bz: number; ra: number; rb: number; besideBodyY: number };
