import type { OutfitGarment } from "@/types/outfit";
import type { StudioSnapshot } from "./editPartOf";
import { layerStack } from "./layerStack";
import { outfitOfStack } from "./outfitOfStack";

/**
 * The studio with outfit garment `index` taken up for editing (CLO: selecting another garment of the avatar): it becomes the
 * garment of the 2D and 3D windows with its fabric, and the one edited until now stays in the outfit, each in its own layer
 * (D-65: editing the tee under a dress keeps the dress over it). A garment taken off for now is put on again to be edited.
 */
export function wornAsEdited(snapshot: StudioSnapshot, index: number): StudioSnapshot {
  const outfit = snapshot.outfit ?? [];
  const taken = outfit[index];
  if (!taken) return snapshot;
  const { spec, material: fabric, tuning, pieceFabrics, pieceContacts } = snapshot;
  const was: OutfitGarment = { spec, fabric, tuning, pieceFabrics, pieceContacts };
  const stack = layerStack(outfit).map((layer) => (layer === "edited" ? was : layer.index === index ? null : outfit[layer.index]));
  return {
    ...snapshot, spec: taken.spec, material: taken.fabric, tuning: taken.tuning, pieceFabrics: taken.pieceFabrics, pieceContacts: taken.pieceContacts,
    outfit: outfitOfStack(stack),
  };
}
