const STYLE_PROPS = ["stroke", "fill", "stroke-width", "stroke-dasharray", "font-size", "font-family"] as const;

/**
 * Saves the SVG with this id as a file at real size (1 viewBox unit = 1 mm). Colours from CSS variables are written into
 * the file, because the file is opened without the page's stylesheet.
 */
export function downloadDeelSvg(svgId: string, fileName: string): void {
  const source = document.getElementById(svgId);
  if (!(source instanceof SVGSVGElement)) return;
  const copy = source.cloneNode(true) as SVGSVGElement;
  const originals = [source, ...source.querySelectorAll("*")];
  const copies = [copy, ...copy.querySelectorAll("*")];
  originals.forEach((element, i) => {
    const computed = getComputedStyle(element);
    for (const prop of STYLE_PROPS) copies[i].setAttribute(prop, computed.getPropertyValue(prop));
    copies[i].removeAttribute("style");
    copies[i].removeAttribute("class");
  });
  const { width, height } = source.viewBox.baseVal;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", `${width}mm`);
  copy.setAttribute("height", `${height}mm`);
  const blob = new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
