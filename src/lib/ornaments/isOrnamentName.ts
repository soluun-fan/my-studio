import type { TeePhotoReading } from "@/types/ai";

type ReadName = NonNullable<TeePhotoReading["parts"]>[number]["name"];
const ORNAMENTS: readonly ReadName[] = ["binding", "knot_buttons", "bow", "ribbon_tie", "round_patch", "diamond_patch"];

/** Whether a read part is one of D-73's ornaments, read by `readOrnament` rather than as an edge part. */
export function isOrnamentName(name: ReadName): boolean {
  return ORNAMENTS.includes(name);
}
