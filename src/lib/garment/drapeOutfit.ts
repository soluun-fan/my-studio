import type { DrapedGarment, DrapedPart, DrapeRequest, WornCloth } from "@/types/drape";
import { drapeOn } from "./drapeOn";
import { joinWornCloth } from "./joinWornCloth";
import { outfitWearer } from "./outfitWearer";

/** Outfits underneath kept while the garment over them is tried in one fabric after another: the last few, by what they are. */
const REMEMBERED = 3;
const remembered = new Map<string, { layers: DrapedPart[][]; worn: WornCloth }>();

/**
 * An outfit draped (plan D12): every garment of `request.outfit` in turn from the body out, each put on over the finished cloth
 * of those inside it (which it meets but does not move), then the request's own garment over them all, on one body
 * (`outfitWearer`). The order is the layering: an outer garment stays outside an inner one. The garments underneath are
 * remembered, so changing only the outer garment drapes only it again.
 */
export function drapeOutfit(request: DrapeRequest, beat?: () => void): DrapedGarment {
  const outfit = request.outfit ?? [];
  const wearer = outfitWearer(request);
  const key = JSON.stringify([outfit, wearer, request.quality]);
  let below = remembered.get(key);
  if (!below) {
    const layers: DrapedPart[][] = [];
    let worn: WornCloth | undefined;
    outfit.forEach((garment, k) => {
      const { parts, state } = drapeOn({ ...garment, mannequin: wearer.mannequin, quality: request.quality }, wearer, worn, beat);
      layers.push(parts);
      const own = state.contact.own;
      worn = joinWornCloth(worn, JSON.stringify([outfit.slice(0, k + 1), wearer, request.quality]), state.positions.subarray(0, own * 3), state.grain.triangles);
    });
    below = { layers, worn: worn! };
    for (const oldest of remembered.keys()) { if (remembered.size < REMEMBERED) break; remembered.delete(oldest); }
    remembered.set(key, below);
  }
  const { parts } = drapeOn({ ...request, mannequin: wearer.mannequin }, wearer, below.worn, beat);
  return { parts, outfit: below.layers };
}
