import type { MeshedPanel } from "@/types/drape";

/** Texture position (m of fabric) of each point of a piece. Cloth has a face: whichever way round a piece is cut, its weave reads the same from outside (denim's twill rises to the right). */
export function panelUv({ points, triangles }: MeshedPanel): number[] {
  let area = 0;
  for (let t = 0; t < triangles.length; t += 3) {
    const a = points[triangles[t]], b = points[triangles[t + 1]], c = points[triangles[t + 2]];
    area += (b.x - a.x) * (a.y - c.y) - (c.x - a.x) * (a.y - b.y);
  }
  const face = area < 0 ? -1 : 1;
  return points.flatMap(({ x, y }) => [x * face, -y]);
}
