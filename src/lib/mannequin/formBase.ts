import type { CutEnd, Surface } from "@/types/mannequin";
import { closeRim } from "./closeRim";
import { evenColumn } from "./evenColumn";
import { extendRim } from "./extendRim";

/** Height (m) of a row, and over how far below the cut the column settles into its even shape. */
const ROW = 0.02;
const SETTLE = 0.05;
/** How much narrower the bottom is than the hips, and the radius (m) its edge is rounded with, in so many rows. */
const TAPER = 0.07;
const ROUNDING = 0.014;
const ROUNDING_ROWS = 5;

/** Goes on from a form's hips, cut at `rim`, down to `bottomY`: one smooth column that narrows a little and ends in a rounded edge. */
export function formBase(hips: Surface, rim: number[], bottomY: number): { surface: Surface; bottomEnd: CutEnd } {
  const spot = (point: number): [number, number] => [hips.positions[point * 3], hips.positions[point * 3 + 2]];
  const column = evenColumn(rim.map(spot));
  const topY = hips.positions[rim[0] * 3 + 1], straightY = bottomY + ROUNDING;
  const rows = Math.ceil((topY - straightY) / ROW);
  const { surface, rim: edge } = extendRim(hips, rim, rows + ROUNDING_ROWS, (_, k, row) => {
    const down = Math.min(1, (row + 1) / rows), turn = (Math.max(0, row + 1 - rows) / ROUNDING_ROWS) * (Math.PI / 2);
    const y = topY + (straightY - topY) * down - ROUNDING * Math.sin(turn);
    const [x, z] = column.at(k, Math.min(1, ((topY - straightY) * down) / SETTLE));
    const size = Math.hypot(x, z), scale = 1 - TAPER * down * down - (ROUNDING * (1 - Math.cos(turn))) / size;
    return [column.x + x * scale, y, column.z + z * scale];
  });
  const xs = edge.map((point) => surface.positions[point * 3] - column.x), zs = edge.map((point) => surface.positions[point * 3 + 2] - column.z);
  return { surface: closeRim(surface, edge), bottomEnd: { x: column.x, y: bottomY, z: column.z, halfWidth: Math.max(...xs), halfDepth: Math.max(...zs) } };
}
