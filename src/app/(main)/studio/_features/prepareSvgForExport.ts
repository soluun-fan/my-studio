import { cleanSvgClone } from "./cleanSvgClone";
import { svgSheetBox } from "./svgSheetBox";

/**
 * Serialises the canvas SVG at true scale (1 unit = 1 cm) with print-safe colours. Its size is its own viewBox's: the drafted
 * pattern's size was wrong once a piece was moved off the drafted sheet (the file came out smaller than 1 : 1).
 */
export function prepareSvgForExport(svg: SVGSVGElement): string {
  const clone = cleanSvgClone(svg), sheet = svgSheetBox(svg);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", `${sheet.width.toFixed(2)}cm`);
  clone.setAttribute("height", `${sheet.height.toFixed(2)}cm`);
  clone.removeAttribute("class");
  clone.setAttribute("style", "color:#0f172a;background:#ffffff;font-family:Helvetica,Arial,sans-serif");
  return new XMLSerializer().serializeToString(clone);
}
