import { garmentKind } from "@/lib/pattern/garmentKind";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import { layerStack } from "./layerStack";
import { outfitOfStack } from "./outfitOfStack";

/**
 * How far out a garment is usually worn: trousers next to the body, a skirt over them (D-83), a tee over both, a dress over a tee,
 * a jacket, deel or vest over all.
 */
const RANK: Record<GarmentKind, number> = { pants: 0, skirt: 0.5, tee: 1, dress: 2, jacket: 3, deel: 3, vest: 3 };

/**
 * The outfit with `garment` put on (D-65), in the layer it is usually worn in: inside the first garment (the edited one
 * included) usually worn farther out than it, else outermost. It can be moved in or out afterwards.
 */
export function withLayerAdded(outfit: OutfitGarment[], edited: GarmentSpec, garment: OutfitGarment): OutfitGarment[] {
  const stack = layerStack(outfit).map((layer) => (layer === "edited" ? null : outfit[layer.index]));
  const rank = RANK[garmentKind(garment.spec)];
  const at = stack.findIndex((worn) => RANK[garmentKind(worn ? worn.spec : edited)] > rank);
  stack.splice(at < 0 ? stack.length : at, 0, garment);
  return outfitOfStack(stack);
}
