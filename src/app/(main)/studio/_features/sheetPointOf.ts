import type { Point } from "@/types/pattern";

/** Where a pointer event falls on the pattern sheet (cm, the sheet's own frame), through the SVG's screen transform. */
export function sheetPointOf(svg: SVGSVGElement, clientX: number, clientY: number): Point {
  const frame = svg.getScreenCTM();
  if (!frame) return { x: 0, y: 0 };
  const at = new DOMPoint(clientX, clientY).matrixTransform(frame.inverse());
  return { x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10 };
}
