/** Where a sash's wound plies are drawn in its texture layout (m): across from `from` to `to`, along u or v. */
export type SashFolds = { isAcrossV: boolean; from: number; to: number; plies: number };

/** Where a sash is tied, and the way it faces there (world, m): `out` from the body, `along` the sash round it. */
export type SashKnotPlace = { at: [number, number, number]; out: [number, number, number]; along: [number, number, number]; width: number };
