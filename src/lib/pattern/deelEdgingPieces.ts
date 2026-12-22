import type { PieceId } from "@/types/pattern";

/** The deel's edging strips (эмжээр, D-74): the pieces a contrast edging seen in a photo is cut from. */
export const DEEL_EDGING_PIECES = ["deelCollarEdging", "deelOpeningEdging", "deelHemEdging", "deelSleeveEdging"] as const satisfies readonly PieceId[];
