import type { DraftedPattern } from "@/types/pattern";
import { cleanSvgClone } from "./cleanSvgClone";

/** Serialises the canvas SVG at true scale (1 unit = 1 cm) with print-safe colours. */
export function prepareSvgForExport(svg: SVGSVGElement, pattern: Pick<DraftedPattern, "width" | "height">): string {
  const clone = cleanSvgClone(svg);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", `${pattern.width.toFixed(2)}cm`);
  clone.setAttribute("height", `${pattern.height.toFixed(2)}cm`);
  clone.removeAttribute("class");
  clone.setAttribute("style", "color:#0f172a;background:#ffffff;font-family:Helvetica,Arial,sans-serif");
  return new XMLSerializer().serializeToString(clone);
}
