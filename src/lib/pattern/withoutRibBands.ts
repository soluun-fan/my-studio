/** Bands are cut from rib bought apart (the fabric note says so), not from the main fabric. */
const RIB_PIECES: readonly string[] = ["neckband", "waistband"];

/** The pieces cut from the main fabric: every piece but the rib bands (neckband, waistband). */
export function withoutRibBands<Piece extends { id: string }>(pieces: Piece[]): Piece[] {
  return pieces.filter((piece) => !RIB_PIECES.includes(piece.id));
}
