import type { SashFit } from "@/types/style";

/**
 * How much shorter (snug) or longer (loose) the worn sash is tied than as Uran ties it (m, D-96), and the cloth under it drawn in
 * by as much. Limits from `tests/garment/sashFitDrape`: each keeps the sash at the waist with no more cloth through cloth than as tied.
 */
const SASH_FIT_M: Record<SashFit, number> = { snug: -0.03, loose: 0.05 };

/** The offset for a sash's fit; none (as tied today) when the design has no fit. */
export function sashFitOffset(fit: SashFit | undefined): number {
  return fit ? SASH_FIT_M[fit] : 0;
}
