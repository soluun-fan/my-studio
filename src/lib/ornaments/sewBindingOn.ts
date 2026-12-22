import { walkedOutline } from "@/lib/garment/walkedOutline";
import type { AddedPartId, BindingCut } from "@/types/addedPart";
import type { GarmentPiece, GarmentSeam, PieceEdge } from "@/types/garment";
import { DEEL_TRIM_EDGES } from "./deelTrimEdges";
import { offsetOutward } from "./offsetOutward";
import { trimRun } from "./trimRun";

type Sewn = { pieces: GarmentPiece[]; seams: GarmentSeam[] };

/**
 * A binding (D-71) on the 3D garment: along each piece of the edge it wraps, a strip as wide as the binding shows, lying on in the piece's
 * own plane just past its edge and sewn to it, so it reads as the contrast edge and can be cut from another fabric (its pieces carry the
 * part's id). The edge is no longer hemmed. On the real garment the binding covers that width of the edge instead of adding to it: a
 * 3D simplification of at most 3 cm, noted in D-71.
 */
export function sewBindingOn({ pieces, seams }: Sewn, id: AddedPartId, cut: BindingCut): Sewn {
  const added: GarmentPiece[] = [], joined: GarmentSeam[] = [], bound = new Map<string, readonly string[]>();
  for (const [key, names] of DEEL_TRIM_EDGES[cut.on]) {
    const base = pieces.find((piece) => piece.key === key), run = base && trimRun(base, names);
    if (!base || !run) continue;
    const strip = added.length ? `${id}-${added.length + 1}` : id, free = offsetOutward(run.points, cut.width / 100, run.outward);
    // Walked as its piece is: back along the sewn edge, out at its start, along the free edge and in again.
    const edges: PieceEdge[] = [
      ...run.edges.map((edge, k) => ({ name: `sewn${k}`, points: edge.points, isBackwards: !edge.isBackwards })).reverse(),
      { name: "start", points: [run.points[0], free[0]] },
      { name: "free", points: free },
      { name: "end", points: [run.points.at(-1)!, free.at(-1)!], isBackwards: true },
    ];
    added.push({ key: strip, pieceId: id, finish: "fabric", hems: [], edges, placement: base.placement, lines: [{ points: walkedOutline(edges), isCut: false }] });
    joined.push(...names.map((name, k): GarmentSeam => ({ a: [strip, `sewn${k}`], b: [key, name] })));
    bound.set(key, [...(bound.get(key) ?? []), ...names]);
  }
  const unhemmed = pieces.map((piece) => (bound.has(piece.key) ? { ...piece, hems: piece.hems.filter((name) => !bound.get(piece.key)!.includes(name)) } : piece));
  return { pieces: [...unhemmed, ...added], seams: [...seams, ...joined] };
}
