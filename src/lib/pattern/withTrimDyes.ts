import type { GarmentSpec } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";
import { DEEL_EDGING_PIECES } from "./deelEdgingPieces";

/** A belt's and an edging's colours: a hex sets it, null takes it back to the garment's cloth, absent leaves it as it is. */
export type TrimColours = { beltHex?: string | null; trimHex?: string | null };

/**
 * The design with its sash cut from a belt's colour and, on a deel, its edging strips from an edging's (D-72 piece colours: display
 * and cutting only, never draped). Both plain: a sash or an edging is a cloth of its own, even on a printed garment.
 */
export function withTrimDyes(spec: GarmentSpec, { beltHex, trimHex }: TrimColours): GarmentSpec {
  const pieces: NonNullable<PrintPlan["pieces"]> = { ...spec.prints?.pieces };
  const dye = (hex: string | null) => (hex ? { hex, print: "plain" as const } : undefined);
  if (beltHex !== undefined) pieces.sash = dye(beltHex);
  if (trimHex !== undefined && spec.kind === "deel") for (const id of DEEL_EDGING_PIECES) pieces[id] = dye(trimHex);
  for (const id of Object.keys(pieces) as (keyof typeof pieces)[]) if (!pieces[id]) delete pieces[id];
  return { ...spec, prints: { ...spec.prints, pieces } };
}
