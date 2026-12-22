import type { ColourRegion } from "@/types/colourRegion";
import type { PieceId } from "@/types/pattern";

/**
 * The pattern pieces each colour region is cut from, in the order the list shows them. Facings and linings are left out: they
 * sit inside and are cut from the garment's cloth. A deel's sleeve facings are its cuff (D-76): turned out, they are what shows.
 */
export const COLOUR_REGION_PIECES: Readonly<Record<ColourRegion, readonly PieceId[]>> = {
  body: ["front", "back", "skirtFront", "skirtBack", "pantsFront", "pantsBack", "deelBody", "deelInnerEnger"],
  collar: ["collar", "collarStand", "topCollar", "underCollar", "deelCollar"],
  hood: ["hood"],
  sleeves: ["sleeve", "topSleeve", "underSleeve"],
  cuffs: ["cuff", "deelCuff", "deelSleeveFacing"],
  bands: ["neckband", "waistband", "topBand", "armholeBand", "placket", "hemBand"],
  edging: ["deelCollarEdging", "deelOpeningEdging", "deelHemEdging", "deelSleeveEdging"],
  sash: ["sash"],
  knots: ["deelButtonStrip", "deelLoopStrip"],
  pockets: ["pocket"],
};
