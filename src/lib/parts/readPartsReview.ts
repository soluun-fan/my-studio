import type { AddedPart, PartEdge } from "@/types/addedPart";
import type { TeePhotoReading } from "@/types/ai";
import type { PhotoReview } from "@/types/photo";

type ReadPart = NonNullable<TeePhotoReading["parts"]>[number];
const EDGES: Partial<Record<ReadPart["on"], PartEdge>> = { neckline: "neckline", armhole: "armhole", sleeve_hem: "sleeveHem", waist: "waist", hem: "hem" };

/**
 * How sure the reader was of each part made from what it named (`readingToParts`, `made`; every tier as sure as the reading it came
 * from), and the names of those the garment has no place for, for the photo card to say so.
 */
export function readPartsReview(read: readonly ReadPart[], made: readonly AddedPart[]): Pick<PhotoReview, "parts" | "leftOut"> {
  const parts: NonNullable<PhotoReview["parts"]> = [], used = new Set<ReadPart>(), sourceOf = new Map<string, ReadPart>();
  for (const part of made) {
    const isFor = ({ name, on }: ReadPart) => (part.kind === "patch" ? name === "patch" && on === part.on : name !== "patch" && EDGES[on] === part.on);
    // Without a waist seam, what is sewn at the waist hangs from the hem.
    const isMoved = ({ name, on }: ReadPart) => part.kind === "edge" && part.on === "hem" && name !== "patch" && on === "waist";
    const from = sourceOf.get(part.on) ?? read.find((one) => !used.has(one) && isFor(one)) ?? read.find((one) => !used.has(one) && isMoved(one));
    if (!from) continue;
    used.add(from);
    sourceOf.set(part.id, from);
    parts.push({ id: part.id, confidence: from.confidence ?? "medium" });
  }
  const leftOut = [...new Set(read.filter((one) => !used.has(one)).map(({ name }) => name))];
  return { ...(parts.length ? { parts } : {}), ...(leftOut.length ? { leftOut } : {}) };
}
