import type { ClothPieceId } from "@/types/freePiece";

/**
 * Pieces meshed finer than the particle distance, as a share of it (CLO sets the distance per piece: finer on sleeves, collars and
 * bands, coarser on large panels; video 16:00). Empty for now: finer sleeves (0.75) broke the hands-on-hips check and finer bands
 * (0.5) broke three contact tests, until armpit and hip contact stop jittering (docs/handoff-3d.md, 2026-12-14). Unlisted pieces use
 * the distance itself.
 */
export const DRAPE_PIECE_FINENESS: Partial<Record<ClothPieceId, number>> = {};
