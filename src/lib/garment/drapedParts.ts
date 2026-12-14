import { VIEWER } from "@/lib/constants";
import type { DrapedPart } from "@/types/drape";
import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";
import { hemStitches } from "./hemStitches";
import { laidFlat } from "./laidFlat";
import { outwardNormals } from "./outwardNormals";

/** Threads float this far (m) off the cloth so they never sink into it. */
const THREAD_LIFT = 0.0007;
/** Rows of topstitching (m in from the hem edge): a twin needle on the body of the garment, one row on sleeves. */
const HEM_ROWS = { trunk: [0.014, 0.02], other: [0.018] };

/** The garment's pieces ready to draw, from where its sewn points are: draped shape, flat shape, texture, threads and pattern lines. */
export function drapedParts({ pieces }: GarmentDesign, { panels }: CutGarment, positions: Float64Array): DrapedPart[] {
  return pieces.map((piece, k): DrapedPart => {
    const panel = panels[k];
    const position = Array.from(panel.particleOf).flatMap((v) => [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]]);
    const normals = outwardNormals(panel, position);
    const { offset, place } = laidFlat(piece, VIEWER.neckY);
    // Cloth has a face: whichever way round a piece is cut, its weave reads the same from outside (denim's twill rises to the right).
    const area = Array.from({ length: panel.triangles.length / 3 }, (_, t) => [0, 1, 2].map((c) => panel.points[panel.triangles[t * 3 + c]]))
      .reduce((sum, [a, b, c]) => sum + (b.x - a.x) * (a.y - c.y) - (c.x - a.x) * (a.y - b.y), 0);
    const face = area < 0 ? -1 : 1;
    const hems = piece.edges.filter((edge) => piece.hems.includes(edge.name));
    const rows = hems.flatMap((hem) => HEM_ROWS[piece.placement.round === "trunk" ? "trunk" : "other"].map((distance) => hemStitches(panel, hem.points, distance)));
    return {
      key: piece.key, pieceId: piece.pieceId, finish: piece.finish, offset, position,
      flat: panel.points.flatMap((point) => place(point)),
      uv: panel.points.flatMap(({ x, y }) => [x * face, -y]),
      index: Array.from(panel.triangles),
      stitches: rows.map(({ corners, weights }) => Array.from({ length: corners.length }, (_, i) => {
        // Point i / 3, axis i % 3.
        const first = i - (i % 3), axis = i % 3;
        return [0, 1, 2].reduce((sum, c) => sum + (position[corners[first + c] * 3 + axis] + normals[corners[first + c] * 3 + axis] * THREAD_LIFT) * weights[first + c], 0);
      })),
      patternLines: piece.lines.map(({ points, isCut }) => ({ isCut, points: points.flatMap((point) => place(point, true)) })),
    };
  });
}
