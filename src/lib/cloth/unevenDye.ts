import type { FabricWeave } from "@/types/fabric";

/**
 * How uneven (share of the colour) each cloth's yarns leave it, seen from further off than one yarn: streaks running with the warp,
 * streaks across with the weft, and soft mottling. Linen's hand-thick flax streaks both ways, denim's ring-dyed warp only lengthwise,
 * brushed wool is mottled; smooth filament and fine cotton are all but even.
 */
export const UNEVEN_DYE: Record<FabricWeave, [warp: number, weft: number, mottle: number]> = {
  linen: [0.2, 0.2, 0.04],
  twill: [0.2, 0, 0.05],
  flannel: [0, 0, 0.12],
  knit: [0, 0.025, 0.02],
  rib: [0, 0, 0.02],
  poplin: [0.02, 0.02, 0.01],
  silk: [0.02, 0.03, 0],
  satin: [0, 0, 0],
  crepe: [0, 0, 0.01],
  leather: [0, 0, 0.06],
  suede: [0, 0, 0.1],
  corduroy: [0.03, 0, 0.04],
  velvet: [0, 0, 0.08],
  net: [0, 0, 0],
  mesh: [0, 0, 0],
};
