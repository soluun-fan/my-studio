import type { Marker, MarkerOptions, MarkerPlacement } from "@/types/marker";
import type { ClothPieceId } from "@/types/freePiece";
import type { PatternPiece, Point } from "@/types/pattern";
import { markerCopies, type MarkerCopy } from "./markerCopies";
import { rasterShape, type RasterShape } from "./rasterShape";

type Candidate = { shape: RasterShape; turned: boolean; polygons: Point[][] };


/** ALD p.36 (adaptations.md §7): manufacturers aim for ~80 %; under 65 % the layout should suggest a change. */
const LOW_FABRIC_USE = 0.65;
/**
 * Lays a single-ply marker for cutting (plan I5): every copy a piece needs (`markerCopies`: pairs mirrored, folds opened
 * out, grain along the fabric, shrinkage added), in three orders (biggest, longest, widest first; the shortest result kept), each where it reaches least far along the fabric and then
 * nearest the top selvedge (bottom-left fill on a grid of `cellCm`, 0.5 cm by default; turned end for end too unless the
 * fabric has a nap). Pieces never overlap and keep `gapCm` (0.2 cm) apart. A piece wider than the fabric is left out
 * (`unplaced`). Efficiency is the pieces' area over width × length used.
 */
export function layMarker(pieces: PatternPiece[], options: MarkerOptions): Marker {
  const copies = markerCopies(pieces, options);
  const extent = (copy: MarkerCopy, axis: "x" | "y") => {
    const values = copy.polygons.flat().map((p) => p[axis]);
    return Math.max(...values) - Math.min(...values);
  };
  // Three orders a cutter would try (biggest, longest, widest first); the shortest marker wins, ties to the first.
  const orders = [(c: MarkerCopy) => c.area, (c: MarkerCopy) => extent(c, "x"), (c: MarkerCopy) => extent(c, "y")];
  return orders
    .map((key) => layInOrder([...copies].sort((a, b) => key(b) - key(a)), options))
    .reduce((best, marker) => (marker.unplaced.length < best.unplaced.length || (marker.unplaced.length === best.unplaced.length && marker.lengthCm < best.lengthCm - 1e-9) ? marker : best));
}

function layInOrder(copies: MarkerCopy[], options: MarkerOptions): Marker {
  const { widthCm, hasNap = false, gapCm = 0.2, cellCm = 0.5 } = options;
  const height = Math.floor(widthCm / cellCm);
  const limit = Math.ceil(copies.reduce((sum, copy) => {
    const xs = copy.polygons.flat().map((p) => p.x);
    return sum + Math.max(...xs) - Math.min(...xs) + 2 * gapCm + 2 * cellCm;
  }, 0) / cellCm) + 1;
  // Per row of the fabric: taken cells, and their running count (prefix) for testing a span at once.
  const taken = Array.from({ length: height }, () => new Uint8Array(limit));
  const prefix = Array.from({ length: height }, () => new Int32Array(limit + 1));
  const fits = ({ rows, columns }: RasterShape, x: number, y: number) =>
    x + columns <= limit && y + rows.length <= height && rows.every((spans, r) => spans.every(([s, e]) => prefix[y + r][x + e] === prefix[y + r][x + s]));
  const placements: MarkerPlacement[] = [];
  const unplaced: ClothPieceId[] = [];
  let lengthCm = 0, placedArea = 0;
  for (const copy of copies) {
    const turns = hasNap ? [false] : [false, true];
    const candidates: Candidate[] = turns.map((turned) => {
      const polygons = turned ? copy.polygons.map((polygon) => polygon.map((p) => ({ x: -p.x, y: -p.y }))) : copy.polygons;
      return { shape: rasterShape(polygons, cellCm, gapCm / 2), turned, polygons };
    });
    let best: { candidate: Candidate; x: number; y: number } | null = null;
    for (const candidate of candidates) {
      search: for (let x = 0; x < (best?.x ?? limit); x++) {
        for (let y = 0; y + candidate.shape.rows.length <= height; y++) {
          if (fits(candidate.shape, x, y)) {
            if (!best || x < best.x || (x === best.x && y < best.y)) best = { candidate, x, y };
            break search;
          }
        }
      }
    }
    if (!best) {
      unplaced.push(copy.pieceId);
      continue;
    }
    const { candidate: { shape, turned, polygons }, x, y } = best;
    shape.rows.forEach((spans, r) => {
      for (const [s, e] of spans) taken[y + r].fill(1, x + s, x + e);
      const row = taken[y + r], sums = prefix[y + r];
      for (let c = 0; c < limit; c++) sums[c + 1] = sums[c] + row[c];
    });
    const shift = { x: x * cellCm - shape.origin.x, y: y * cellCm - shape.origin.y };
    const outline = polygons.map((polygon) => polygon.map((p) => ({ x: p.x + shift.x, y: p.y + shift.y })));
    lengthCm = Math.max(lengthCm, ...outline.flat().map((p) => p.x));
    placedArea += copy.area;
    placements.push({ pieceId: copy.pieceId, copy: copy.copy, mirrored: copy.mirrored, unfolded: copy.unfolded, turned, outline });
  }
  const efficiency = lengthCm > 0 ? placedArea / (widthCm * lengthCm) : 0;
  return { widthCm, lengthCm, efficiency, isBelowBenchmark: efficiency < LOW_FABRIC_USE, placements, unplaced };
}
