import type { ClothesMask, Pixels } from "@/types/photo";

/** The colours (RGB) of the clothes pixels inside a box (pixels, clipped to the photo), row by row from its top. */
export function clothesPixels({ data, width }: Pixels, mask: ClothesMask, box: { left: number; top: number; right: number; bottom: number }): number[][][] {
  const x0 = Math.max(0, Math.round(box.left)), x1 = Math.min(mask.width, Math.round(box.right));
  const y0 = Math.max(0, Math.round(box.top)), y1 = Math.min(mask.height, Math.round(box.bottom));
  const rows: number[][][] = [];
  for (let y = y0; y < y1; y++) {
    const row: number[][] = [];
    for (let x = x0; x < x1; x++) {
      if (!mask.isClothes[y * mask.width + x]) continue;
      const at = (y * width + x) * 4;
      row.push([data[at], data[at + 1], data[at + 2]]);
    }
    rows.push(row);
  }
  return rows;
}
