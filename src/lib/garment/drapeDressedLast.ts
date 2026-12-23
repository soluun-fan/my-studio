import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import type { UnderLayerStore } from "@/types/outfit";
import type { GarmentSpec } from "@/types/pattern";
import { drapeOn } from "./drapeOn";
import { drapeOutfit } from "./drapeOutfit";
import { joinWornCloth } from "./joinWornCloth";
import { outfitWearer } from "./outfitWearer";

/**
 * A garment with pieces dressed last (`dressedLastSplit`): the inner garment draped first, then the dressed-last pieces put on over
 * its finished cloth, which they meet but do not move (as an outfit's garments, D12), on one body. Both come back as one garment's
 * parts. Trims (G1, G2) hold the inner garment only. Under an outfit, the inner garment is the outfit's outermost layer.
 */
export function drapeDressedLast(request: DrapeRequest, { inner, outer }: { inner: GarmentSpec; outer: GarmentSpec }, beat?: () => void, store?: UnderLayerStore): DrapedGarment {
  const { fabric, tuning, pieceFabrics, pieceContacts, quality } = request;
  const outerRequest = { ...request, spec: outer, trims: undefined };
  if (request.outfit?.length) {
    const dressed = drapeOutfit({ ...outerRequest, outfit: [...request.outfit, { spec: inner, fabric, tuning, pieceFabrics, pieceContacts }] }, beat, store);
    const layers = dressed.outfit ?? [];
    return { parts: [...(layers.at(-1) ?? []), ...dressed.parts], outfit: layers.slice(0, -1) };
  }
  const wearer = outfitWearer({ ...outerRequest, outfit: [{ spec: inner, fabric }] });
  const below = drapeOn({ ...request, spec: inner, mannequin: wearer.mannequin }, wearer, undefined, beat);
  const own = below.state.contact.own;
  const worn = joinWornCloth(undefined, JSON.stringify([inner, wearer, quality]), below.state.positions.subarray(0, own * 3), below.state.grain.triangles);
  const over = drapeOn({ ...outerRequest, mannequin: wearer.mannequin }, wearer, worn, beat);
  return { parts: [...below.parts, ...over.parts], threads: [...(below.threads ?? []), ...(over.threads ?? [])] };
}
