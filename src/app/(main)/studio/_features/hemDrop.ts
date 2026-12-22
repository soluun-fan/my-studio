import type { AddedPart } from "@/types/addedPart";

/** How far (m) the parts sewn on at the hem hang below it, tier under tier: the camera takes them in. */
export function hemDrop(parts: AddedPart[] | undefined): number {
  const drops = new Map<string, number>([["hem", 0]]);
  for (const part of parts ?? []) {
    const above = part.kind === "edge" ? drops.get(part.on) : undefined;
    if (above !== undefined && part.kind === "edge") drops.set(part.id, above + part.depth / 100);
  }
  return Math.max(...drops.values());
}
