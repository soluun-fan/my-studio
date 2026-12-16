import type { GarmentDesign } from "@/types/garment";
import type { ElasticChain, PieceContacts } from "@/types/layers";
import type { CutGarment } from "./cutGarment";

/**
 * The elastic edges of a garment (D5) as a chain of particle pairs: along each named edge of each piece, neighbouring points
 * pulled to `ratio` of their distance on the flat piece. Undefined when no piece has elastic; an edge name a piece lacks is skipped.
 */
export function pieceElastic(design: GarmentDesign, cut: CutGarment, contacts?: PieceContacts): ElasticChain | undefined {
  const a: number[] = [], b: number[] = [], rest: number[] = [], strength: number[] = [];
  design.pieces.forEach((piece, k) => {
    for (const elastic of contacts?.[piece.pieceId]?.elastic ?? []) {
      const along = cut.edges[k][elastic.edge];
      if (!along) continue;
      const { points, particleOf } = cut.panels[k];
      for (let i = 0; i + 1 < along.length; i++) {
        const from = along[i], to = along[i + 1];
        a.push(particleOf[from]);
        b.push(particleOf[to]);
        rest.push(Math.hypot(points[to].x - points[from].x, points[to].y - points[from].y) * elastic.ratio);
        strength.push(elastic.strength);
      }
    }
  });
  if (!a.length) return undefined;
  return { a: Uint32Array.from(a), b: Uint32Array.from(b), rest: Float64Array.from(rest), strength: Float32Array.from(strength) };
}
