import type { ClothesMask } from "@/types/photo";

/** The widest unbroken run of the person across a row that meets the columns `from`–`to`, and the share of it that is clothes; null when all there is background. */
export function figureRun({ isClothes, isFigure = isClothes, width }: ClothesMask, y: number, from: number, to: number): { x0: number; x1: number; clothes: number } | null {
  const row = y * width;
  let widest: { x0: number; x1: number } | null = null;
  for (let x = Math.max(0, from); x <= Math.min(width - 1, to); x++) {
    if (!isFigure[row + x]) continue;
    let x0 = x, x1 = x;
    while (x0 > 0 && isFigure[row + x0 - 1]) x0--;
    while (x1 < width - 1 && isFigure[row + x1 + 1]) x1++;
    if (!widest || x1 - x0 > widest.x1 - widest.x0) widest = { x0, x1 };
    x = x1;
  }
  if (!widest) return null;
  let clothes = 0;
  for (let x = widest.x0; x <= widest.x1; x++) clothes += isClothes[row + x];
  return { ...widest, clothes: clothes / (widest.x1 - widest.x0 + 1) };
}
