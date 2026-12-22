import type { ColourRegion, ColourRegionRow } from "@/types/colourRegion";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceId } from "@/types/pattern";
import { COLOUR_REGION_PIECES } from "./colourRegionPieces";
import { SHOWN_CUT_FROM } from "./shownCutFrom";

/**
 * The colour regions this pattern has (only those it cuts), each with its pieces and the 3D parts drawn from them, so a row
 * selects the same parts in 3D as a tap on the garment does. A deel's sleeves are cut in one with its body: they are the Body row.
 */
export function colourRegionsOf(drafted: readonly ClothPieceId[]): ColourRegionRow[] {
  const has = new Set(drafted);
  return (Object.entries(COLOUR_REGION_PIECES) as [ColourRegion, readonly PieceId[]][]).flatMap(([region, pieces]) => {
    const cut = pieces.filter((piece) => has.has(piece));
    if (cut.length === 0) return [];
    const borrowed = (Object.entries(SHOWN_CUT_FROM) as [PieceId, PieceId][]).filter(([part, source]) => cut.includes(source) && !has.has(part)).map(([part]) => part);
    return [{ region, cut, shown: [...cut, ...borrowed] }];
  });
}
