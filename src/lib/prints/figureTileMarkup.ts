import type { FabricPrint } from "@/types/fabric";
import { cloudTileMarkup } from "./cloudTileMarkup";
import { floralTileMarkup } from "./floralTileMarkup";
import { paisleyTileMarkup } from "./paisleyTileMarkup";
import { roundelTileMarkup } from "./roundelTileMarkup";

/**
 * A figured print's repeat (D-79) as SVG markup and its tile (mm): floral, paisley, roundel and cloud are drawn at their real size,
 * larger than the fabric texture's tile, so the 3D cloth wears them as a picture over the yarns (`PrintRepeatDecal`). Null for
 * every other print, which the yarn texture draws itself.
 */
export function figureTileMarkup(print: FabricPrint, ground: string, figure: string): { tile: number; markup: string } | null {
  switch (print) {
    case "floral": return floralTileMarkup(ground, figure);
    case "paisley": return paisleyTileMarkup(ground, figure);
    case "roundel": return roundelTileMarkup(figure);
    case "cloud": return cloudTileMarkup(figure);
    default: return null;
  }
}
