import type { Page } from "playwright/test";

/**
 * Where on screen to click a piece's edge near a share (0…1, by length) along it, while a sewing tool (`sew`, `SewingLayer`) or
 * the topstitch tool (`topstitch`, `TopstitchLayer`) is on: read from the edge's click band (`data-<tool>-piece`, `-edge`), so
 * mirrored and moved pieces need no maths here. Steps inwards from `share` until the band itself is on top there (a tool panel
 * may cover part of the sheet); null when no part of the edge's first half from that end can be clicked.
 */
export async function edgePoint(page: Page, piece: string, edge: number, share: number, tool: "sew" | "topstitch" = "sew") {
  return page.evaluate(({ piece, edge, share, tool }) => {
    const band = document.querySelector<SVGPathElement>(`path[data-${tool}-piece="${piece}"][data-${tool}-edge="${edge}"]`);
    const toScreen = band?.getScreenCTM();
    if (!band || !toScreen) throw new Error(`no edge ${edge} of ${piece} for ${tool}`);
    const inwards = share < 0.5 ? 1 : -1;
    for (let step = 0; step <= 7; step++) {
      const { x, y } = band.getPointAtLength(band.getTotalLength() * (share + inwards * step * 0.05));
      const point = new DOMPoint(x, y).matrixTransform(toScreen);
      if (document.elementFromPoint(point.x, point.y) === band) return { x: point.x, y: point.y };
    }
    return null;
  }, { piece, edge, share, tool });
}
