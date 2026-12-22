import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import type { DecorationKind, PhotoDecoration } from "@/types/photoDecoration";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";
import { decorationGraphic } from "./decorationGraphic";

/**
 * The design with decorations copied from a photo (D-82) as graphics on its pieces (`decorationGraphic`), named by `nameOf`, each to be
 * moved, sized, turned or removed on the 2D sheet like any graphic; display and pattern marks only, never draped. Those with no piece
 * to go on, already placed, and any past the most graphics a design keeps, are left out; the same design when none is placed.
 */
export function withPhotoDecorations(spec: GarmentSpec, pattern: DraftedPattern, decorations: readonly PhotoDecoration[], nameOf: (kind: DecorationKind) => string): GarmentSpec {
  const list: PieceGraphic[] = [...(spec.graphics ?? [])];
  for (const decoration of decorations) {
    if (list.length >= GRAPHIC.most) break;
    // Already on the design (the studio opened on the same photo again).
    if (list.some(({ src }) => src === decoration.src)) continue;
    const graphic = decorationGraphic(pattern, decoration, nameOf(decoration.kind));
    if (!graphic) continue;
    list.push({ ...graphic, id: `graphic-${Math.max(0, ...list.map(({ id }) => Number(id.slice(8)))) + 1}` });
  }
  return list.length === (spec.graphics?.length ?? 0) ? spec : { ...spec, graphics: list };
}
