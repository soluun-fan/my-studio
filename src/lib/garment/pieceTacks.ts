import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts, TackChain } from "@/types/layers";
import type { Point } from "@/types/pattern";
import type { CutGarment } from "./cutGarment";

/**
 * The tacks of a garment (D8) as the solver holds them: each tacked point found as the mesh point nearest to it on every cut of its
 * piece, and the other end on the nearer cut of the other piece, or its mirrored point (by where the cloth lies, `positions`).
 * A tack's `cut` (either end) names the one cut it holds, as the user clicked it.
 * A pin to the avatar holds where its point lies once the garment is sewn; on a piece no seam joins (a belt, a loose strip) it
 * holds from the start where the piece was laid, as CLO's pins do: nothing sewing does will move it, and unheld it would fall.
 * Glued pieces (D7) come as particle sets to bond once sewn. Undefined when there is nothing to hold.
 */
export function pieceTacks(design: GarmentDesign, cut: CutGarment, positions: Float64Array, contacts?: PieceContacts): TackChain | undefined {
  const nearest = (k: number, at: Point) => {
    const { points, particleOf } = cut.panels[k];
    let best = 0, distance = Infinity;
    points.forEach((point, i) => {
      const d = Math.hypot(point.x - at.x / 100, point.y - at.y / 100);
      if (d < distance) [best, distance] = [i, d];
    });
    return particleOf[best];
  };
  const gap = (u: number, v: number) => Math.hypot(...[0, 1, 2].map((axis) => positions[u * 3 + axis] - positions[v * 3 + axis]));
  const a: number[] = [], b: number[] = [], target: number[] = [], isAvatar: number[] = [], strength: number[] = [];
  const sewn = new Set(design.seams.flatMap((seam) => [seam.a[0], seam.b[0]]));
  design.pieces.forEach((piece, k) => {
    for (const tack of contacts?.[piece.pieceId]?.tacks ?? []) {
      // A tack started on one cut of a piece cut twice (its `cut`, the part key) holds there only.
      if (tack.cut && tack.cut !== piece.key) continue;
      const from = nearest(k, tack.at);
      let to = -1;
      if ("piece" in tack.to) {
        const other = tack.to;
        // A piece is drawn by its left half: the mirrored point (right half) is a candidate too, so each cut finds its own side.
        const mirrored = { x: -other.at.x, y: other.at.y };
        const ends = design.pieces.flatMap((candidate, j) => (candidate.pieceId === other.piece && (!other.cut || other.cut === candidate.key) ? [nearest(j, other.at), nearest(j, mirrored)] : []));
        if (!ends.length) continue;
        to = ends.reduce((best, end) => (gap(from, end) < gap(from, best) ? end : best));
      }
      const isHeldNow = "avatar" in tack.to && !sewn.has(piece.key);
      a.push(from);
      b.push(to);
      target.push(...("world" in tack.to ? tack.to.world : isHeldNow ? positions.subarray(from * 3, from * 3 + 3) : [0, 0, 0]));
      isAvatar.push("avatar" in tack.to && !isHeldNow ? 1 : 0);
      strength.push(tack.strength);
    }
  });
  // Glue (D7): each glued pair of pieces as their particle sets, bonded by `solveTacks` once the garment is sewn.
  const particlesOf = (id: string) => Uint32Array.from(design.pieces.flatMap((piece, k) => (piece.pieceId === id ? [...cut.panels[k].particleOf] : [])));
  const glue = design.pieces.flatMap((piece) => (contacts?.[piece.pieceId]?.glue ?? []).map((other): [Uint32Array, Uint32Array] => [particlesOf(piece.pieceId), particlesOf(other)]))
    .filter(([one, other]) => one.length > 0 && other.length > 0);
  if (!a.length && !glue.length) return undefined;
  return { ...(glue.length ? { glue } : {}), a: Uint32Array.from(a), b: Int32Array.from(b), target: Float64Array.from(target), isAvatar: Uint8Array.from(isAvatar), isSet: Uint8Array.from(isAvatar, (avatar) => 1 - avatar), strength: Float32Array.from(strength) };
}
