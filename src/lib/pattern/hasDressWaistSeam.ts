import type { GarmentSpec } from "@/types/pattern";

/** Whether a dress is cut at the waist: its skirt is a piece of its own, a sash covers the seam (D-38), or a generated part (a peplum) is sewn into it (D-59). */
export function hasDressWaistSeam({ style, addedParts }: Pick<GarmentSpec, "style" | "addedParts">): boolean {
  return (style.skirt ?? "straight") !== "straight" || Boolean(style.hasSash) || Boolean(addedParts?.some(({ on }) => on === "waist"));
}
