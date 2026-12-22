import { dressedLastSplit } from "@/lib/garment/dressedLastSplit";
import { drapeOn } from "@/lib/garment/drapeOn";
import { joinWornCloth } from "@/lib/garment/joinWornCloth";
import { outfitWearer } from "@/lib/garment/outfitWearer";
import type { DrapeRequest, WornCloth } from "@/types/drape";
import type { OutfitGarment } from "@/types/outfit";
import { garmentCrossings } from "./garmentCrossings";

/**
 * Every garment of an outfit request draped as `drapeGarment` drapes it (under the edited one, a belt's own garment, the belt, those
 * worn over), innermost first, each with its crossings: `own`, through itself; `through`, its cloth through the cloth under it or
 * that through it (all crossings with the cloth under it, less its own and those already there); `points`, its finished cloth (x, y, z), `parts` the same by piece.
 */
export function outfitLayersOf(request: DrapeRequest) {
  const split = dressedLastSplit(request.spec);
  const outfit: OutfitGarment[] = request.outfit ?? [];
  const under = outfit.filter((garment) => !garment.isOver), over = outfit.filter((garment) => garment.isOver);
  const own = split ? [{ ...request, spec: split.inner }, { ...request, spec: split.outer, trims: undefined }] : [request];
  const stack = [...under, ...own, ...over];
  const wearer = outfitWearer({ ...request, outfit: [...under, ...over] });
  let worn: WornCloth | undefined, before = 0;
  return stack.map((garment, k) => {
    const { parts, state } = drapeOn({ ...garment, outfit: undefined, mannequin: wearer.mannequin }, wearer, worn);
    const count = state.contact.own;
    const ownCrossings = garmentCrossings(state.positions.subarray(0, count * 3), state.grain.triangles);
    const all = garmentCrossings(state.positions, state.contact.triangles);
    worn = joinWornCloth(worn, `layer-${k}`, state.positions.subarray(0, count * 3), state.grain.triangles);
    const points = state.positions.slice(0, count * 3);
    const layer = { own: ownCrossings, through: all - ownCrossings - before, isFinite: points.every(Number.isFinite), points, parts };
    before = all; // every crossing now in the worn cloth
    return layer;
  });
}
