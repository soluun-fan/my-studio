import type { FabricId } from "@/types/fabric";
import type { Marker } from "@/types/marker";
import type { PatternPiece, YardageEstimate } from "@/types/pattern";
import { fabricLayoutOf } from "./fabricLayoutOf";

/** Fabrics with a pile that looks different each way: their pieces all point one way. */
const NAPPED_FABRICS: readonly FabricId[] = ["velvet", "corduroy", "suede"];
/** For squaring the cut ends, as `estimateYardage` adds. */
const SPARE_CM = 10;

/**
 * The fabric to buy, read off the layout drawn beside it, rounded up to 10 cm. Pieces cut from another colour, or too wide for the
 * fabric, are not on one cloth: then the estimate stands (`isDrawn` false: the picture is not the length to buy).
 */
export function fabricToBuy(pieces: PatternPiece[], material: FabricId, yardage: YardageEstimate): { layout: Marker; lengthCm: number; isDrawn: boolean } {
  const layout = fabricLayoutOf(pieces, NAPPED_FABRICS.includes(material));
  const isDrawn = !yardage.contrast && layout.unplaced.length === 0;
  return { layout, isDrawn, lengthCm: Math.ceil((isDrawn ? layout.lengthCm + SPARE_CM : yardage.lengthCm) / 10 - 1e-6) * 10 };
}
