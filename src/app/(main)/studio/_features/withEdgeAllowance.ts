import type { EdgeAllowance } from "@/types/allowance";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

/** Allowances (cm) the schema accepts: 0–5, as ALD p.34 gives for allowances and hems. */
const MOST_CM = 5;

/**
 * The spec with one edge's seam allowance set by hand (plan B6), held to 0–5 cm; null gives the edge back the garment's
 * allowance, and an empty piece or garment drops its entry so the default cut stays bit-identical.
 */
export function withEdgeAllowance(spec: GarmentSpec, piece: ClothPieceId, key: string, change: EdgeAllowance | null): GarmentSpec {
  const edges = { ...spec.allowances?.[piece] };
  delete edges[key];
  if (change) edges[key] = { ...change, width: Math.min(MOST_CM, Math.max(0, Math.round(change.width * 100) / 100)) };
  const allowances = { ...spec.allowances };
  delete allowances[piece];
  if (Object.keys(edges).length) allowances[piece] = edges;
  const next: GarmentSpec = { ...spec, allowances };
  if (!Object.keys(allowances).length) delete next.allowances;
  return next;
}
