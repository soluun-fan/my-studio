import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import type { AddedPart } from "@/types/addedPart";
import type { DecorationKind, PhotoDecoration } from "@/types/photoDecoration";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";
import type { PieceDye } from "@/types/prints";
import { decorationGraphic } from "./decorationGraphic";
import { decorationPart } from "./decorationPart";

/**
 * The design with decorations copied from a photo (D-82): a bow on the front or back made for real (`decorationPart`, cut in the
 * colour seen), any other as a graphic on its piece (`decorationGraphic`), named by `nameOf`, to be moved, sized, turned or removed on
 * the 2D sheet like any graphic; graphics are display and pattern marks only, never draped. Those with no piece to go on, already
 * placed (a bow already made on that side), and any past the most graphics or parts a design keeps, are left out; the same design when none is placed.
 */
export function withPhotoDecorations(spec: GarmentSpec, pattern: DraftedPattern, decorations: readonly PhotoDecoration[], nameOf: (kind: DecorationKind) => string): GarmentSpec {
  const graphics: PieceGraphic[] = [...(spec.graphics ?? [])], parts: AddedPart[] = [...(spec.addedParts ?? [])];
  const dyes: Record<string, PieceDye> = {};
  for (const decoration of decorations) {
    // Already on the design (the studio opened on the same photo again).
    if (graphics.some(({ src }) => src === decoration.src)) continue;
    // A bow the reader also listed among the sewn-on parts is made once, by that part.
    const { region } = decoration.spot;
    if (decoration.kind === "bow" && parts.some((part) => part.kind === "patch" && part.look === "bow" && part.on === region)) continue;
    const id = `part-${Math.max(0, ...parts.map((part) => Number(part.id.slice(5)))) + 1}` as const;
    const part = parts.length < ADDED_PART_LIMITS.most ? decorationPart(spec, pattern, decoration, id) : undefined;
    if (part) {
      parts.push(part);
      if (decoration.hex) dyes[id] = { hex: decoration.hex };
      continue;
    }
    const graphic = graphics.length < GRAPHIC.most && decorationGraphic(pattern, decoration, nameOf(decoration.kind));
    if (graphic) graphics.push({ ...graphic, id: `graphic-${Math.max(0, ...graphics.map((each) => Number(each.id.slice(8)))) + 1}` });
  }
  const isSame = graphics.length === (spec.graphics?.length ?? 0) && parts.length === (spec.addedParts?.length ?? 0);
  if (isSame) return spec;
  const prints = Object.keys(dyes).length ? { ...spec.prints, pieces: { ...spec.prints?.pieces, ...dyes } } : spec.prints;
  return { ...spec, graphics: graphics.length ? graphics : undefined, addedParts: parts.length ? parts : undefined, prints };
}
