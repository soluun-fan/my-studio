import { vestShape } from "@/lib/pattern/vestShape";
import type { GarmentPiece } from "@/types/garment";
import type { GarmentSpec } from "@/types/pattern";

/** How long (m) each side button's tack is, up and down through its place: 3 cm upright kept every vest drape free of crossings (2026-12-23; 1–2.5 cm, or across, let satin, wool or brocade through itself). */
const TACK = 0.03;

/**
 * The хантааз's two small buttons on the right side (`vestShape`, D-77), as marks the outer and inner fronts both carry at the same
 * place: sewn mark to mark, they button the outer front down onto the inner one beside the side seam, as the knot button holds its corner.
 */
export function vestSideTacks(spec: GarmentSpec): NonNullable<GarmentPiece["marks"]> {
  return vestShape(spec).buttons.slice(1).map(({ x, y }, k) => ({
    name: `sideButton${k}`,
    points: [{ x: x / 100, y: y / 100 - TACK / 2 }, { x: x / 100, y: y / 100 + TACK / 2 }],
  }));
}
