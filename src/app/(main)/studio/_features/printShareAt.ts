import { FABRIC_TILE_MM } from "@/lib/constants";
import { brocadeShareAt } from "@/lib/prints/brocadeShareAt";
import { kheeShareAt } from "@/lib/prints/kheeShareAt";
import { MEANDER_CELLS as MEANDER } from "@/lib/prints/meanderCells";
import type { FabricPrint } from "@/types/fabric";

const wrap = (x: number, period: number) => ((x % period) + period) % period;
/** 1 inside a band from `from` to `to` of every `period` mm, with an edge one yarn soft. */
const band = (x: number, period: number, from: number, to: number) => {
  const middle = (from + to) / 2, away = Math.abs(wrap(x - middle + period / 2, period) - period / 2);
  return Math.min(1, Math.max(0, ((to - from) / 2 - away) / 0.12 + 0.5));
};

const CELL = FABRIC_TILE_MM / MEANDER[0].length;
/** One row of hooks to a tile, between two border lines (mm from the tile's top); plain cloth up to the next row. */
const HOOKS_FROM = 16;
const BORDER = { from: 10, to: 12 };

function meander(u: number, v: number): number {
  const row = Math.floor((v - HOOKS_FROM) / CELL), below = FABRIC_TILE_MM - v;
  if (row >= 0 && row < MEANDER.length) return MEANDER[row][Math.floor(u / CELL)] === "#" ? 1 : 0;
  return band(v, FABRIC_TILE_MM, BORDER.from, BORDER.to) + band(below, FABRIC_TILE_MM, BORDER.from, BORDER.to);
}

/**
 * How much of a cloth's second colour shows at (u, v) mm (v runs along the grain): 0 its ground, 1 the pattern. True to size, and
 * every repeat divides the fabric tile. Yarn-dyed checks show both colours evenly where a coloured warp crosses a plain weft.
 */
export function printShareAt(print: FabricPrint, u: number, v: number): number {
  switch (print) {
    case "plain": return 0;
    case "stripes": return band(v, FABRIC_TILE_MM / 2, 10, 21);
    case "pinstripe": return 0.85 * band(u, FABRIC_TILE_MM / 4, 7.6, 8.4);
    case "gingham": return (band(u, 12.8, 0, 6.4) + band(v, 12.8, 0, 6.4)) / 2;
    case "tartan": return Math.min(1, [u, v].reduce((sum, x) => sum + 0.5 * band(x, FABRIC_TILE_MM, 6, 26) + 0.5 * band(x, FABRIC_TILE_MM, 30, 32) + 0.35 * band(x, FABRIC_TILE_MM, 47, 48.5), 0));
    case "dots": {
      const half = FABRIC_TILE_MM / 4, column = Math.floor(u / half);
      const away = Math.hypot(wrap(u, half) - half / 2, wrap(v + (wrap(column, 2) * half) / 2, half) - half / 2);
      return Math.min(1, Math.max(0, (2.6 - away) / 0.12 + 0.5));
    }
    case "brocade": return brocadeShareAt(u, v);
    // Drawn over the yarns at their own size (`PrintRepeatDecal`, D-78): the yarns stay the ground's.
    case "floral": case "paisley": case "roundel": case "cloud": case "photo": return 0;
    case "meander": return meander(u, v);
    case "olzii": case "khas": case "oroolt": case "tumenNaslan": return kheeShareAt(print, u, v);
  }
}
