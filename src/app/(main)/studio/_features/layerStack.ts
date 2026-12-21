import type { OutfitGarment } from "@/types/outfit";

/** A place in the layers worn: one of the outfit's garments (by its index in the outfit), or the garment being edited. */
export type Layer = { index: number } | "edited";

/**
 * Every garment worn, innermost first (D-65): the outfit's garments under the one edited, the edited one, then those over it.
 * The outfit already keeps that order (all without `isOver` first), so this only places the edited garment between them.
 */
export function layerStack(outfit: OutfitGarment[]): Layer[] {
  const layers: Layer[] = outfit.map((garment, index) => ({ index, isOver: garment.isOver })).filter(({ isOver }) => !isOver).map(({ index }) => ({ index }));
  layers.push("edited");
  outfit.forEach((garment, index) => { if (garment.isOver) layers.push({ index }); });
  return layers;
}
