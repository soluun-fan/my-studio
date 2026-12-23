import type { DrapedGarment, DrapedPart, DrapeRequest, WornCloth } from "@/types/drape";
import type { OutfitGarment, UnderLayers, UnderLayerStore } from "@/types/outfit";
import { drapeOn } from "./drapeOn";
import { joinWornCloth } from "./joinWornCloth";
import { outfitWearer } from "./outfitWearer";

/** Outfits underneath kept while the garment over them is tried in one fabric after another: the last few, by what they are. */
const REMEMBERED = 3;
const remembered = new Map<string, UnderLayers>();

/**
 * An outfit draped (plan D12): every garment of `request.outfit` worn under the request's own (no `isOver`) in turn from the body
 * out, each put on over the finished cloth of those inside it (which it meets but does not move), then the request's own garment
 * over them all, then those flagged `isOver` over that (D-65: a dress over the tee being edited), on one body (`outfitWearer`).
 * The order is the layering: an outer garment stays outside an inner one. The garments underneath are remembered, so changing
 * only a garment over them drapes only it (and those over it) again; `store` keeps them between requests too (a server's disk, so
 * another worker, a restarted server or a repeat skips draping them: a jacket over a tee spent 45 of its 173 s on the tee). Kept
 * layers are exactly as draped, so the garment over them is the same to the bit. `outfit` comes back in the request's order.
 */
export function drapeOutfit(request: DrapeRequest, beat?: () => void, store?: UnderLayerStore): DrapedGarment {
  const outfit = request.outfit ?? [];
  const under = outfit.filter((garment) => !garment.isOver), over = outfit.filter((garment) => garment.isOver);
  const wearer = outfitWearer(request);
  const putOn = (garment: OutfitGarment | DrapeRequest, worn: WornCloth | undefined, key: string) => {
    const { parts, state, onArm } = drapeOn({ ...garment, mannequin: wearer.mannequin, quality: request.quality }, wearer, worn, beat);
    const own = state.contact.own;
    // Its sleeves go with the arms while the next garment is dressed over it (D-83).
    return { parts, worn: joinWornCloth(worn, key, state.positions.subarray(0, own * 3), state.grain.triangles, onArm) };
  };
  const key = JSON.stringify([under, wearer, request.quality]);
  let below = remembered.get(key) ?? store?.read(key) ?? undefined;
  if (!below) {
    const layers: DrapedPart[][] = [];
    let worn: WornCloth | undefined;
    under.forEach((garment, k) => {
      const dressed = putOn(garment, worn, JSON.stringify([under.slice(0, k + 1), wearer, request.quality]));
      layers.push(dressed.parts);
      worn = dressed.worn;
    });
    below = { layers, worn };
    if (under.length) store?.write(key, below);
  }
  if (!remembered.has(key)) {
    for (const oldest of remembered.keys()) { if (remembered.size < REMEMBERED) break; remembered.delete(oldest); }
    remembered.set(key, below);
  }
  if (!over.length) {
    const { parts } = drapeOn({ ...request, mannequin: wearer.mannequin }, wearer, below.worn, beat);
    return { parts, outfit: below.layers };
  }
  const edited = putOn({ ...request, outfit: undefined }, below.worn, JSON.stringify([under, request.spec, wearer]));
  let worn = edited.worn;
  const overLayers = over.map((garment, k) => {
    const dressed = putOn(garment, worn, JSON.stringify([under, request.spec, over.slice(0, k + 1), wearer]));
    worn = dressed.worn;
    return dressed.parts;
  });
  let [u, o] = [0, 0];
  return { parts: edited.parts, outfit: outfit.map((garment) => (garment.isOver ? overLayers[o++] : below.layers[u++])) };
}
