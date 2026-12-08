import type { SheetScale } from "./parseScaleParam";

/** SVG width/height: real millimetres at 1:1, or the container width when fitting the screen. */
export function sheetSize(scale: SheetScale, width_mm: number, height_mm: number): { width: string; height?: string } {
  if (scale === "true") return { width: `${width_mm}mm`, height: `${height_mm}mm` };
  return { width: "100%" };
}
