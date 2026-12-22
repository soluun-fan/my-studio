import type { Fit } from "@/types/style";

/**
 * How much shorter (cm) than its spec length a tee or dress hanging from the neck point reaches straight down on the studio's
 * figure: the length is drafted along the body, over the shoulder slope and the bust, so the draped hem sits this much higher
 * than `VIEWER.neckY − length`; a closer fit follows the body more. Calibrated on the studio's own drapes (eval 2026-12-21,
 * 39 Natural-look renders of tees and dresses at known lengths, read back by the photo measuring): the median shortfall per
 * kind and fit, rounded to 0.5 cm. Without it every photo's tee came out 4.5 cm and dress 3.5 cm shorter than the photo
 * (median); leave-one-out, the length error falls from 3.8 to 1.3 cm (mean absolute).
 */
export const NECK_HANG_TAKE_UP: Partial<Record<"tee" | "dress", Record<Fit, number>>> = {
  tee: { slim: 5, regular: 5, oversized: 2.5 },
  dress: { slim: 4, regular: 1.5, oversized: 3 },
};
