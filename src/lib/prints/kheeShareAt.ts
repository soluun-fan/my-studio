import type { KheeId } from "@/types/prints";
import { KHEE_DRAWINGS } from "./kheeDrawings";
import { kheeMask } from "./kheeMask";

const masks = new Map<KheeId, ReturnType<typeof kheeMask>>();
const wrap = (x: number, period: number) => ((x % period) + period) % period;

/** How much of an хээ covers the cloth at (u, v) mm (0 … 1), read smoothly from its drawn grid; the grid is drawn on first use. */
export function kheeShareAt(khee: KheeId, u: number, v: number): number {
  let mask = masks.get(khee);
  if (!mask) {
    mask = kheeMask(KHEE_DRAWINGS[khee]);
    masks.set(khee, mask);
  }
  const { size, values } = mask, perMm = size / KHEE_DRAWINGS[khee].tileMm;
  const x = wrap(u * perMm - 0.5, size), y = wrap(v * perMm - 0.5, size);
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = (x0 + 1) % size, y1 = (y0 + 1) % size;
  const top = values[y0 * size + x0] * (1 - fx) + values[y0 * size + x1] * fx;
  const bottom = values[y1 * size + x0] * (1 - fx) + values[y1 * size + x1] * fx;
  return top * (1 - fy) + bottom * fy;
}
