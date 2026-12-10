import type { PlainMesh } from "@/types/deelFitting";
import type { MannequinMesh } from "@/types/mannequin";

/** The mannequin to draw: its body below the neck and, if it has one, the smooth shop-mannequin head. */
export function mannequinMeshes(mannequin: MannequinMesh): PlainMesh[] {
  if (!mannequin.heads) return [{ positions: mannequin.position, indices: mannequin.index }];
  const { bodyIndexCount, egg } = mannequin.heads;
  return [
    { positions: mannequin.position, indices: mannequin.index.slice(0, bodyIndexCount) },
    { positions: egg.position, indices: egg.index.slice(0, egg.shown) },
  ];
}
