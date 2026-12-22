import type { BeltType } from "./belt";

/**
 * What a drawn piece is when it was added ready-made from the Trims tab (D-64): a belt of its type, or a tie. The studio names it
 * in the sewing steps and the list of what to buy from this; absent = a piece drawn by hand.
 */
export type PieceTrim = { kind: "belt"; type: BeltType } | { kind: "tie" };
