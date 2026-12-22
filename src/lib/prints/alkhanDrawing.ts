import { FABRIC_TILE_MM } from "@/lib/constants";
import type { KheeDrawing } from "@/types/prints";
import { MEANDER_CELLS } from "./meanderCells";

const CELL = FABRIC_TILE_MM / MEANDER_CELLS[0].length;
/** As the cloth draws it (`printShareAt`): one row of hooks 16 mm from the tile's top, between two border lines. */
const HOOKS_FROM = 16, BORDER = { from: 10, to: 12 };

/** Алхан хээ (the hammer meander) as squares: each run of "#" cells in a row is one square-cornered bar, with its two border lines. */
export function alkhanDrawing(): KheeDrawing {
  const rects = MEANDER_CELLS.flatMap((row, r) => [...row.matchAll(/#+/g)].map((run) => ({
    x: (run.index ?? 0) * CELL, y: HOOKS_FROM + r * CELL, width: run[0].length * CELL, height: CELL,
  })));
  const lines = [BORDER.from, FABRIC_TILE_MM - BORDER.to].map((y) => ({ x: 0, y, width: FABRIC_TILE_MM, height: BORDER.to - BORDER.from }));
  return { tileMm: FABRIC_TILE_MM, strokes: [], rects: [...rects, ...lines] };
}
