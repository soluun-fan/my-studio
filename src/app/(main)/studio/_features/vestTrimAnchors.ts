import type { DrapedPart } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import { vestTrimPoints } from "./vestTrimPoints";

type Anchor = [number, number, number];

/** Where the хантааз's button places lie on the draped outer front (D-77, `vestTrimPoints`). Null before the garment is draped. */
export function vestTrimAnchors(parts: DrapedPart[], spec: GarmentSpec): Anchor[] | null {
  const outer = parts.find(({ pieceId }) => pieceId === "vestOuterFront");
  if (!outer) return null;
  return vestTrimPoints(outer.uv, spec).map((best) => [outer.position[best * 3], outer.position[best * 3 + 1], outer.position[best * 3 + 2]]);
}
