import { ORNAMENT_SIZES } from "./ornamentSizes";

/** `total` cm of bias strip cut in equal strips no longer than a bias strip can be (`ORNAMENT_SIZES.biasStrip`), each with a join's cloth when there are several. */
export function biasStrips(total: number): { strips: number; length: number } {
  const { biasStrip, join } = ORNAMENT_SIZES;
  const strips = Math.max(1, Math.ceil(total / (biasStrip - join)));
  return { strips, length: Math.round((total / strips + (strips > 1 ? join : 0)) * 10) / 10 };
}
