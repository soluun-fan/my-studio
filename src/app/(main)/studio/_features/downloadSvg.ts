import { prepareSvgForExport } from "./prepareSvgForExport";

export function downloadSvg(svg: SVGSVGElement, fileName: string): void {
  const markup = `<?xml version="1.0" encoding="UTF-8"?>\n${prepareSvgForExport(svg)}`;
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
