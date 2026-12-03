import { escapeXml } from "@/lib/projects/escapeXml";

/** A4 tiles, 10 mm margins and overlaps; SVG units remain mm throughout. */
export function buildPatternPrint(svg: string, width: number, height: number, title: string, instructions: string) {
  const columns = Math.ceil((width - 10) / 180), rows = Math.ceil((height - 10) / 267);
  const inner = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  const pages = Array.from({ length: rows * columns }, (_, i) => {
    const row = Math.floor(i / columns), column = i % columns;
    return `<section class="page"><svg xmlns="http://www.w3.org/2000/svg" width="190mm" height="277mm" viewBox="${column * 180} ${row * 267} 190 277" font-family="Arial, sans-serif">${inner}<rect x="${column * 180}" y="${row * 267}" width="190" height="277" stroke="black" fill="none" stroke-width="0.2" stroke-dasharray="2 2"/></svg><footer>${row + 1} / ${rows} · ${column + 1} / ${columns} · ${i + 1} / ${rows * columns}</footer></section>`;
  }).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeXml(title)}</title><style>
    @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:14px Arial;color:black;background:white}
    .page{position:relative;width:210mm;height:297mm;padding:10mm;break-after:page;overflow:hidden}.page:last-child{break-after:auto}svg{display:block}footer{position:absolute;bottom:3mm;left:10mm;font-size:9px}
    </style></head><body><section class="page"><h1>${escapeXml(title)}</h1><p>${escapeXml(instructions)}</p><svg width="110mm" height="110mm" viewBox="0 0 110 110"><rect x="5" y="5" width="100" height="100" fill="none" stroke="black" stroke-width="0.5"/><text x="20" y="55" font-size="6">100 × 100 mm</text></svg><p>${columns} × ${rows} = ${columns * rows} A4</p></section>${pages}</body></html>`;
}
