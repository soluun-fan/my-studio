import type { PieceContact } from "@/types/layers";

/**
 * Every simulation setting of a piece back at its plain value, merged first into a trim's own (D-64): a new belt or tie takes the
 * number of a piece deleted before it, and must not keep that piece's stiffness, layer, tacks or glue.
 */
export const FRESH_CONTACT: PieceContact = {
  layer: 0, thicknessMm: 0, weftPct: 100, warpPct: 100, pressurePa: 0, strengthen: 1, state: undefined, elastic: [], tacks: [], glue: [], steam: [],
};
