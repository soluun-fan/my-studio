import type { DrapeMesh } from "@/types/drape";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import { HEM_TURN } from "@/lib/constants";
import type { Point } from "@/types/pattern";
import type { CutGarment } from "./cutGarment";
import type { BandStay } from "@/types/construction";
import { constructionOf } from "./constructionOf";
import { drawnInShare } from "./drawnInShare";
import { middleOf } from "./middleOf";
import { seamParticles } from "./seamParticles";

const distanceTo = (line: Point[], { x, y }: Point) => line.reduce((best, b, i) => {
  if (i === 0) return best;
  const a = line[i - 1], dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.min(best, Math.hypot(x - a.x - dx * t, y - a.y - dy * t));
}, Infinity);

/**
 * The garment as cloth to simulate, from where its loose points are: still in separate pieces, or `isSewn`, with the points of
 * each seam joined into one (halfway between them). Turned-up hems, bands and seams carry extra plies. Pieces not `isUsed`
 * keep their points but have no cloth. `isDrawnIn`: a belt over it has been tied (`drawnInShare`).
 */
export function clothOf(design: GarmentDesign, cut: CutGarment, loose: Float64Array, isSewn: boolean, isUsed: (piece: GarmentPiece) => boolean = () => true, isDrawnIn = isSewn): DrapeMesh {
  const { pieces } = design;
  const count = isSewn ? cut.sewnCount : cut.looseCount;
  const positions = new Float64Array(count * 3), shared = new Float64Array(count), layers = new Float64Array(count).fill(1);
  const isBodice = new Uint8Array(count), isRib = new Uint8Array(count), isElastic = new Uint8Array(count);
  const stiffen = pieces.some((piece) => piece.strengthen) ? new Float64Array(count).fill(1) : undefined;
  const triangles: number[] = [], corners: number[] = [];
  const stays: (BandStay | undefined)[] = [];
  pieces.forEach((piece, k) => {
    const panel = cut.panels[k];
    const particle = (local: number) => (isSewn ? panel.particleOf[local] : cut.first[k] + local);
    const hems = piece.edges.filter((edge) => piece.hems.includes(edge.name)).map((edge) => edge.points);
    const xs = panel.points.map((point) => point.x);
    const gather = piece.elasticLength ? piece.elasticLength / (Math.max(...xs) - Math.min(...xs)) : 1;
    panel.points.forEach((point, local) => {
      const v = particle(local);
      for (let axis = 0; axis < 3; axis++) positions[v * 3 + axis] += loose[(cut.first[k] + local) * 3 + axis];
      shared[v]++;
      if (piece.finish === "band" || hems.some((hem) => distanceTo(hem, point) < HEM_TURN)) layers[v] = 2;
      if (piece.placement.round === "trunk") isBodice[v] = 1;
      if (piece.pieceId === "neckband" || piece.pieceId === "armholeBand" || piece.pieceId === "cuff" || piece.pieceId === "hemBand") isRib[v] = 1;
      if (piece.elasticLength) isElastic[v] = 1;
      if (stiffen && piece.strengthen) stiffen[v] = Math.max(stiffen[v], piece.strengthen);
    });
    if (isUsed(piece)) {
      panel.triangles.forEach((local, k) => {
        const first = k - (k % 3), share = isDrawnIn && design.drawnIn ? drawnInShare(design, piece, middleOf(panel.points, panel.triangles, first)) : 1;
        triangles.push(particle(local)); corners.push(panel.points[local].x * gather * share, panel.points[local].y);
      });
      for (let t = 0; t < panel.triangles.length / 3; t++) stays.push(piece.stay);
    }
  });
  const onSeam = isSewn ? seamParticles(design, cut) : shared;
  for (let v = 0; v < count; v++) {
    for (let axis = 0; axis < 3; axis++) positions[v * 3 + axis] /= shared[v] || 1;
    // Sewn seams carry their pressed allowances: an extra ply along the stitch line (none where the cloth only folds).
    if (shared[v] > 1 && onSeam[v]) layers[v] = Math.max(layers[v], 2);
  }
  const construction = constructionOf(design, cut, isSewn, isUsed);
  return {
    positions, triangles: Uint32Array.from(triangles), corners: Float64Array.from(corners), layers, isBodice, isRib, isElastic,
    isSeam: Uint8Array.from(shared, (points, v) => (points > 1 && onSeam[v] ? 1 : 0)),
    stitches: isSewn && construction.stitches.a.length ? construction.stitches : undefined,
    folds: construction.folds.length ? construction.folds : undefined, stiffen,
    stays: pieces.some((piece) => piece.stay) ? stays : undefined,
  };
}
