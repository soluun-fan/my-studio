import { dressedLastSplit } from "@/lib/garment/dressedLastSplit";
import { joinWornCloth } from "@/lib/garment/joinWornCloth";
import { outfitWearer } from "@/lib/garment/outfitWearer";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { DrapeRequest } from "@/types/drape";

/**
 * A request with pieces dressed last settled as the server drapes it (`drapeDressedLast`, coarse cloth only): the inner garment
 * first, then the dressed-last pieces over its finished cloth, on one body. `positions` / `triangles` are both garments' cloth
 * together (the inner's points first, `innerCount` of them), for counting crossings between and within them.
 */
export function settleDressedOver(request: DrapeRequest) {
  const { inner, outer } = dressedLastSplit(request.spec)!;
  const wearer = outfitWearer({ ...request, spec: outer, outfit: [{ spec: inner, fabric: request.fabric }] });
  const below = settleGarment({ ...request, spec: inner, mannequin: wearer.mannequin }, undefined, undefined, wearer);
  const innerCount = below.state.contact.own;
  const worn = joinWornCloth(undefined, "inner", below.state.positions.subarray(0, innerCount * 3), below.state.grain.triangles);
  const over = settleGarment({ ...request, spec: outer, trims: undefined, mannequin: wearer.mannequin }, undefined, worn, wearer);
  const outerCount = over.state.contact.own;
  const positions = new Float64Array((innerCount + outerCount) * 3);
  positions.set(below.state.positions.subarray(0, innerCount * 3));
  positions.set(over.state.positions.subarray(0, outerCount * 3), innerCount * 3);
  const triangles = [...below.state.grain.triangles, ...Array.from(over.state.grain.triangles, (v) => v + innerCount)];
  return { below, over, innerCount, positions, triangles, wearer };
}
