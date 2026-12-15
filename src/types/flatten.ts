/** A piece of a 3D surface to flatten: points (m, x y z after each other) and triangles (three point indices each, counter-clockwise seen from outside). */
export type SurfacePatch = { positions: Float64Array; triangles: Uint32Array };

/** A flattened patch: each point's place in the flat (m, x y after each other), the patch's triangles unchanged. */
export type FlatPatch = { points: Float64Array; triangles: Uint32Array };

/**
 * How much a flattened patch stretches against the surface it came from, per triangle: its flat area over its 3D area, and the
 * largest and smallest flat edge length over the 3D one (1 = true to the surface; above, the flat piece is bigger).
 */
export type FlatDistortion = { area: Float64Array; longest: Float64Array; shortest: Float64Array };

/** Options of `flattenPatch`: ease (fraction, −0.2 … 0.2: −0.1 cuts the piece 10 % smaller for a stretch fit) and ARAP rounds. */
export type FlattenOptions = { ease?: number; rounds?: number };
