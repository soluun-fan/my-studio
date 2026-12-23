import type { DrapedGarment, DrapedPart, DrapeRequest, WornCloth } from "@/types/drape";
import type { UnderLayerStore } from "@/types/outfit";
import { drapeDressedLast } from "./drapeDressedLast";
import { dressedLastSplit } from "./dressedLastSplit";
import { drapeOn } from "./drapeOn";
import { drapeOutfit } from "./drapeOutfit";
import { requestWearer } from "./requestWearer";
import { wearerOf } from "./wearerOf";

/** Garments worn underneath, kept while another is tried over them in one fabric after another. */
const UNDER_REMEMBERED = 2;
const remembered = new Map<string, { parts: DrapedPart[]; worn: WornCloth }>();

/** The garment worn underneath, draped first on the same body; its welded cloth is what the garment over it meets. */
function underOf({ under, mannequin, quality }: DrapeRequest & Required<Pick<DrapeRequest, "under">>, beat?: () => void) {
  const key = JSON.stringify([under, mannequin, quality]);
  const known = remembered.get(key);
  if (known) return known;
  const request = { spec: under.spec, fabric: under.fabric, mannequin, quality };
  const { parts, state } = drapeOn(request, wearerOf(under.spec, mannequin), undefined, beat);
  const own = state.contact.own;
  const worn = { key, positions: state.positions.slice(0, own * 3), triangles: state.grain.triangles };
  for (const oldest of remembered.keys()) { if (remembered.size < UNDER_REMEMBERED) break; remembered.delete(oldest); }
  remembered.set(key, { parts, worn });
  return { parts, worn };
}

/**
 * The finished garment, ready to draw: every piece draped at rest (and cut finer at the end), its flat pattern shape, its threads and its
 * pattern lines, and a few sewing threads per seam (C3). A garment worn underneath is draped first, on the same body, and this one is put on over its finished cloth.
 * `beat` is called often while it works; `store` keeps an outfit's draped under-layers between requests (`drapeOutfit`).
 */
export function drapeGarment(request: DrapeRequest, beat?: () => void, store?: UnderLayerStore): DrapedGarment {
  // Pieces dressed last (a top over the tee, a belt) go on over the rest once it is finished, as an outer layer.
  const split = dressedLastSplit(request.spec);
  if (split) return drapeDressedLast(request, split, beat, store);
  if (request.outfit?.length) return drapeOutfit(request, beat, store);
  const wearer = requestWearer(request);
  const below = request.under ? underOf({ ...request, under: request.under, mannequin: wearer.mannequin }, beat) : undefined;
  const { parts, threads } = drapeOn(request, wearer, below?.worn, beat);
  return below ? { parts, under: below.parts, threads } : { parts, threads };
}
