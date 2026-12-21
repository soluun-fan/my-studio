import type { OutfitGarment } from "@/types/outfit";

/**
 * The outfit for garments worn in `stack` order, innermost first, where `null` is the garment being edited (D-65): those inside
 * it lose `isOver`, those outside it get it, so the outfit keeps all under the edited garment first.
 */
export function outfitOfStack(stack: (OutfitGarment | null)[]): OutfitGarment[] {
  const edited = stack.indexOf(null);
  return stack.flatMap((garment, k) => {
    if (!garment) return [];
    const rest: OutfitGarment = { ...garment };
    delete rest.isOver;
    return [k > edited ? { ...rest, isOver: true as const } : rest];
  });
}
