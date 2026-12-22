import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import type { GarmentSpec, PatternPiece } from "@/types/pattern";
import type { KheeId } from "@/types/prints";
import { motifSvg } from "./motifSvg";
import { svgDataUrl } from "./svgDataUrl";

/** A new embroidery mark's width (cm). */
const FIRST_WIDTH_CM = 8;

/**
 * The design with one more embroidery mark (D-72): an хээ placed in the middle of `piece`, 8 cm wide, in `hex`, to be moved,
 * sized and turned on the 2D sheet like any graphic. The same design when it already has as many graphics as it keeps.
 */
export function withEmbroidery(spec: GarmentSpec, piece: PatternPiece, khee: KheeId, hex: string, name: string): GarmentSpec {
  const list = spec.graphics ?? [];
  if (list.length >= GRAPHIC.most) return spec;
  const id = `graphic-${Math.max(0, ...list.map(({ id: each }) => Number(each.slice(8)))) + 1}` as const;
  const { minX, minY, maxX, maxY } = piece.bounds;
  const mark = { id, piece: piece.id, name, src: svgDataUrl(motifSvg(khee, hex)), x: (minX + maxX) / 2, y: (minY + maxY) / 2, width: FIRST_WIDTH_CM, aspect: 1, angle: 0, motif: { khee } };
  return { ...spec, graphics: [...list, mark] };
}
