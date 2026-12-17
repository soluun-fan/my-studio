import { isRibBand } from "./isRibBand";

/** The pieces cut from the main fabric: every piece but the rib bands (neckband, waistband). */
export function withoutRibBands<Piece extends { id: string }>(pieces: Piece[]): Piece[] {
  return pieces.filter((piece) => !isRibBand(piece));
}
