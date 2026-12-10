import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";

/** How many A4 tiles (columns × rows) a sheet of `width` × `height` mm needs; tiles butt edge to edge. */
export function deelTileGrid(width: number, height: number): { columns: number; rows: number; count: number } {
  const columns = Math.ceil(width / DEEL_PATTERN_SETTINGS.tileWidth);
  const rows = Math.ceil(height / DEEL_PATTERN_SETTINGS.tileHeight);
  return { columns, rows, count: columns * rows };
}
