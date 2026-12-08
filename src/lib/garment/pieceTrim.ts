import type { ClothTrim } from "@/types/trim";
import type { GarmentDesign } from "@/types/garment";
import type { Point } from "@/types/pattern";
import type { CutGarment } from "./cutGarment";

/** Farther than this (m) from a line, nothing of it shows on the cloth. */
const FAR = 0.06;

/** How far `point` is from the nearest of these lines, and how far along it (m; each line goes on where the one before ended). */
function nearest(lines: Point[][], point: Point): [gap: number, along: number] {
  let gap = FAR, along = 0, walked = 0;
  for (const line of lines) {
    for (let k = 1; k < line.length; k++) {
      const a = line[k - 1], dx = line[k].x - a.x, dy = line[k].y - a.y, length = Math.hypot(dx, dy);
      if (length < 1e-9) continue;
      const share = Math.min(1, Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (length * length)));
      const away = Math.hypot(a.x + dx * share - point.x, a.y + dy * share - point.y);
      if (away < gap) { gap = away; along = walked + share * length; }
      walked += length;
    }
  }
  return [gap, along];
}

/** Where a piece is sewn, hemmed and left with a free edge: what the 3D view needs to draw its seams and the thickness of its edges. */
export function pieceTrim({ pieces, seams }: GarmentDesign, { panels, edges }: CutGarment, k: number): ClothTrim {
  const piece = pieces[k];
  const sewn = new Set(seams.flatMap(({ a, b }) => [a, b]).filter(([key]) => key === piece.key).map(([, edge]) => edge));
  const seamLines = [...piece.edges.filter(({ name }) => sewn.has(name)).map(({ points }) => points), ...(piece.darts ?? []).flatMap(({ a, b }) => [a, b])];
  const hemLines = piece.edges.filter(({ name }) => piece.hems.includes(name)).map(({ points }) => points);
  return {
    lines: panels[k].points.flatMap((point) => [...nearest(seamLines, point), ...nearest(hemLines, point)]),
    freeEdges: piece.edges.filter(({ name }) => !sewn.has(name)).flatMap(({ name }) => edges[k][name].slice(1).flatMap((to, i) => [edges[k][name][i], to])),
  };
}
