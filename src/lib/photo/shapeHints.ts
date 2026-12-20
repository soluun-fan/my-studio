import type { GarmentKind } from "@/types/pattern";
import type { GarmentShape, ShapeHints } from "@/types/photo";

/**
 * Chest width (share of the shoulder joints' span) below which a top looks close-fitting and above which it looks loose, and the
 * hem-to-waist width above which a skirt looks flared. TODO(calibrate): provisional guesses, 2026-12-20; set them at the midpoints
 * of the medians of our own Natural-look renders per fit and skirt (photo-to-3d.md §7.4) before any hint may change the spec.
 */
const SLIM_BELOW = 1.15, LOOSE_ABOVE = 1.35, FLARED_ABOVE = 1.35;

/** What a garment's measured shape suggests for its fit and skirt; null where the shape lacks the width or the kind has no such choice. */
export function shapeHints(shape: GarmentShape, kind: GarmentKind): ShapeHints {
  const hasFit = kind !== "skirt" && kind !== "pants", hasSkirt = kind === "dress" || kind === "skirt";
  const fit = !hasFit || shape.chest === null ? null : shape.chest < SLIM_BELOW ? "slim" : shape.chest > LOOSE_ABOVE ? "oversized" : "regular";
  const skirt = !hasSkirt || shape.hem === null || shape.waist === null ? null : shape.hem / shape.waist > FLARED_ABOVE ? "flared" : "straight";
  return { fit, skirt };
}
