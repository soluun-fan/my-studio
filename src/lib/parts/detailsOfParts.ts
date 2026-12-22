import type { AddedPart } from "@/types/addedPart";
import type { UndraftedDetail } from "@/types/ai";

/** The photo details a garment's generated parts draft after all, so they are not listed as left out: ruffles, separate cuffs, pockets, knot buttons. */
export function detailsOfParts(parts: readonly AddedPart[] = []): UndraftedDetail[] {
  const isFull = parts.some((part) => part.kind === "edge" && (part.gather > 1 || part.flare > 1));
  return [
    ...(isFull ? ["ruffles" as const] : []),
    ...(parts.some((part) => part.kind === "edge" && part.on === "sleeveHem") ? ["cuffs" as const] : []),
    ...(parts.some((part) => part.kind === "patch" && !part.look) ? ["pockets" as const] : []),
    // D-71: a deel's knot buttons are its buttons.
    ...(parts.some(({ kind }) => kind === "knots") ? ["buttons" as const] : []),
  ];
}
