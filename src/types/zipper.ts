import type { SeamSide } from "./sewing";

/**
 * A zipper (G2, CLO's Zipper): two tapes sewn along two seam sides of the drafted pattern, `a` and `b`, each walked as its seam side
 * runs. `closed` (0 … 1) is how far it is zipped up from the sides' starts: there the two tapes are held together, tooth to tooth.
 */
export type Zipper = { id: `zipper-${number}`; a: SeamSide; b: SeamSide; closed: number };
