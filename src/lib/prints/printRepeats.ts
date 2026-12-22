import type { FabricPrint } from "@/types/fabric";
import type { PrintRepeat } from "@/types/prints";

/**
 * How each print repeats on the cloth (mm across `u` and along `v`, as `printShareAt` and `printTileSvg` draw it; 0: no repeat that
 * way), where a mirror line can lie on it, upright and across (the middle of a stripe or motif, so a fold or a centre seam shows it whole), and
 * whether it has an up and a down (laid one way, D-72).
 */
export const PRINT_REPEATS: Record<FabricPrint, PrintRepeat> = {
  plain: { u: 0, v: 0, mirrorU: 0, mirrorV: 0, isOneWay: false },
  stripes: { u: 0, v: 32, mirrorU: 0, mirrorV: 15.5, isOneWay: false },
  pinstripe: { u: 16, v: 0, mirrorU: 8, mirrorV: 0, isOneWay: false },
  gingham: { u: 12.8, v: 12.8, mirrorU: 3.2, mirrorV: 3.2, isOneWay: false },
  tartan: { u: 64, v: 64, mirrorU: 16, mirrorV: 16, isOneWay: false },
  dots: { u: 32, v: 16, mirrorU: 8, mirrorV: 8, isOneWay: false },
  brocade: { u: 64, v: 64, mirrorU: 0, mirrorV: 0, isOneWay: true },
  floral: { u: 160, v: 160, mirrorU: 0, mirrorV: 0, isOneWay: true },
  paisley: { u: 120, v: 120, mirrorU: 0, mirrorV: 0, isOneWay: true },
  roundel: { u: 200, v: 200, mirrorU: 50, mirrorV: 50, isOneWay: false },
  cloud: { u: 150, v: 150, mirrorU: 0, mirrorV: 0, isOneWay: true },
  photo: { u: 0, v: 0, mirrorU: 0, mirrorV: 0, isOneWay: true },
  meander: { u: 32, v: 64, mirrorU: 0, mirrorV: 0, isOneWay: true },
  olzii: { u: 64, v: 64, mirrorU: 32, mirrorV: 32, isOneWay: false },
  khas: { u: 32, v: 32, mirrorU: 16, mirrorV: 16, isOneWay: false },
  oroolt: { u: 32, v: 32, mirrorU: 16, mirrorV: 16, isOneWay: false },
  tumenNaslan: { u: 32, v: 32, mirrorU: 16, mirrorV: 16, isOneWay: false },
};
