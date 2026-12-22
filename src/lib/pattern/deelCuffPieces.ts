import type { PieceId } from "@/types/pattern";

/** The pieces a deel's contrast cuff is cut from: the sleeve facings, turned out over the sleeve end, or the цомбон cuff (D-76). */
export const DEEL_CUFF_PIECES = ["deelSleeveFacing", "deelCuff"] as const satisfies readonly PieceId[];
