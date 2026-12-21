import type { OutfitGarment } from "@/types/outfit";
import { layerStack } from "./layerStack";
import { outfitOfStack } from "./outfitOfStack";

/**
 * The outfit with garment `index` one layer in (−1, toward the body) or out (+1), trading places with its neighbour, the edited
 * garment too (D-65: moving the edited one out is moving the garment over it in). Unchanged at the innermost or outermost layer.
 */
export function withLayerMoved(outfit: OutfitGarment[], index: number, by: -1 | 1): OutfitGarment[] {
  const stack = layerStack(outfit).map((layer) => (layer === "edited" ? null : outfit[layer.index]));
  const from = stack.indexOf(outfit[index]), to = from + by;
  if (from < 0 || to < 0 || to >= stack.length) return outfit;
  [stack[from], stack[to]] = [stack[to], stack[from]];
  return outfitOfStack(stack);
}
