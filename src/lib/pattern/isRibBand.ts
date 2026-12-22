/** Bands cut from rib bought apart (the fabric note says so), not from the main fabric. */
const RIB_PIECES: readonly string[] = ["neckband", "waistband", "hemBand"];

/** Whether a piece is a rib band (neckband, waistband, jacket hem band): cut once from rib, not from the main fabric. */
export function isRibBand(piece: { id: string }): boolean {
  return RIB_PIECES.includes(piece.id);
}
