import { garmentKind } from "@/lib/pattern/garmentKind";
import { sewPartsOn } from "@/lib/parts/sewPartsOn";
import type { GarmentDesign } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { draftSeamId } from "@/lib/sewing/draftSeamId";
import { sewUserSeams } from "@/lib/sewing/sewUserSeams";
import { linkedSeams } from "@/lib/sewing/linkedSeams";
import { linkedFreePieces } from "@/lib/pattern/linkedFreePieces";
import { freeGarmentPieces } from "./freeGarmentPieces";
import { withLineFolds } from "./withLineFolds";
import { jacketDesign } from "./jacketDesign";
import { pantsDesign } from "./pantsDesign";
import { skirtDesign } from "./skirtDesign";
import { topDesign } from "./topDesign";
import { ruffleTopDesign } from "./ruffleTopDesign";
import { arrangedPlacement } from "./arrangedPlacement";
import { arrangedPointOf } from "./arrangedPointOf";
import { movedPlacement } from "./movedPlacement";
import { sharedPointShifts } from "./sharedPointShifts";
import { deelDesign } from "./deelDesign";
import { vestDesign } from "./vestDesign";

/**
 * How the drafted pattern is cut, sewn and put on the mannequin, with the pieces drawn by hand added (`freeGarmentPieces`). A new
 * kind of garment needs only a design of its own here. Pieces the user put on an arrangement point (C6) start there,
 * side by side when several share one.
 */
export function designGarment(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin, construction?: "ruffle"): GarmentDesign {
  // Internal lines used as folds (B4, D4) become pressed creases of the pieces they are drawn on; none = sewn exactly as before.
  const design = withLineFolds(sewnDesign(spec, pattern, mannequin, construction), spec.internalLines, pattern, spec.freePieces && linkedFreePieces(spec.freePieces));
  const points = spec.arrangement;
  if (!points) return design;
  const shifts = sharedPointShifts(design.pieces, points);
  return { ...design, pieces: design.pieces.map((piece) => {
    const value = points[piece.key], point = arrangedPointOf(value);
    if (!value) return piece;
    // On its point if it has one, else where its garment lays it; then the hand moves (D9).
    const placed = point ? arrangedPlacement(point, piece, mannequin, shifts.get(piece.key)) : piece.placement;
    return { ...piece, placement: typeof value === "string" ? placed : movedPlacement(placed, value) };
  }) };
}

function sewnDesign(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin, construction?: "ruffle"): GarmentDesign {
  const drafted = cutDesign(spec, pattern, mannequin, construction);
  // Drafted seams the user unpicked (C5, by `draftSeamId`) come apart; their edges are then free for the user's own seams.
  const removed = new Set(spec.seams?.removed ?? []);
  const cut = removed.size ? { ...drafted, seams: drafted.seams.filter((seam) => !removed.has(draftSeamId(seam))) } : drafted;
  // Seams sewn by hand (C1) join the cut pieces wherever their spans lie; none = sewn exactly as drafted.
  if (!spec.seams?.added.length) return cut;
  const freePieces = spec.freePieces && linkedFreePieces(spec.freePieces);
  return sewUserSeams(cut, linkedSeams(spec.seams.added, freePieces ?? [], pattern), pattern, freePieces).design;
}

function cutDesign(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin, construction?: "ruffle"): GarmentDesign {
  const plain = draftedDesign(spec, pattern, mannequin, construction);
  // Generated parts (ruffles, tiers, patches) are sewn on before anything drawn or sewn by hand.
  const drafted = spec.addedParts?.length && !construction && !spec.isDrawnOnly ? sewPartsOn(plain, pattern) : plain;
  if (!spec.freePieces?.length) return drafted;
  // Cut from the outline as edited in 2D (points moved, added, bent; scaled), not as first drawn.
  const linked = linkedFreePieces(spec.freePieces);
  const edited = linked.map((free) => {
    const piece = pattern.pieces.find(({ id }) => id === free.id);
    return piece ? { ...free, start: piece.start, outline: piece.outline } : free;
  });
  // Laid round the body in the order the user's seams join them (mirrors' copies too), not the order they were drawn.
  const seams = spec.seams?.added.length ? linkedSeams(spec.seams.added, linked, pattern) : [];
  return { ...drafted, pieces: [...drafted.pieces, ...freeGarmentPieces(edited, seams)] };
}

function draftedDesign(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin, construction?: "ruffle"): GarmentDesign {
  if (construction === "ruffle") return ruffleTopDesign(spec, mannequin);
  // Drawn pieces only: nothing drafted, nothing sewn yet; the arms come free of the trunk where the body's armpits are.
  if (spec.isDrawnOnly) return { pieces: [], seams: [], underarmY: mannequin.landmarks.armpitY };
  if (garmentKind(spec) === "deel") return deelDesign(spec, mannequin);
  switch (garmentKind(spec)) {
    case "skirt": return skirtDesign(spec, pattern, mannequin);
    case "pants": return pantsDesign(spec, pattern, mannequin);
    case "jacket": return jacketDesign(spec, pattern, mannequin);
    case "vest": return vestDesign(pattern, spec);
    default: return topDesign(spec, pattern, mannequin);
  }
}
