import type { AddedPartId } from "@/types/addedPart";
import type { GarmentPiece, GarmentSeam, PartPanel, PieceEdge, Placement } from "@/types/garment";
import type { Point } from "@/types/pattern";
import type { RingEdge } from "./partRingEdges";
import { partOutlinePoint } from "./partOutlinePoint";

/** Angle (radians) between points along a flounce's arcs. */
const ARC_STEP = 0.03;

/** One panel of an edge part as a cut piece (m): its sewn edge in as many parts (`sewn0`, `sewn1` …) as garment edges it is sewn to, then its end, free edge and start. */
export function partPanelPiece(id: AddedPartId, key: string, part: PartPanel, placement: Placement, base: readonly RingEdge[]): { piece: GarmentPiece; seams: GarmentSeam[] } {
  const { cut } = part, total = base.reduce((sum, { length }) => sum + length, 0);
  const at = (along: number, down: number): Point => { const { x, y } = partOutlinePoint(cut, along, down, part.from + (part.to - part.from) * along); return { x: x / 100, y: y / 100 }; };
  const row = (from: number, to: number, down: number): Point[] => {
    const steps = cut.radius === null ? 1 : Math.max(1, Math.ceil((Math.abs(to - from) * cut.sewn) / cut.radius / ARC_STEP));
    return Array.from({ length: steps + 1 }, (_, k) => at(from + ((to - from) * k) / steps, down));
  };
  let walked = 0;
  const sewn = base.map(({ length, isAgainst }, k): PieceEdge => {
    const from = walked / total;
    walked += length;
    const points = row(from, walked / total, 0);
    return { name: `sewn${k}`, points: isAgainst ? points.reverse() : points, isBackwards: isAgainst };
  });
  const outline = [...row(0, 1, 0), ...row(1, 0, 1)];
  return {
    piece: {
      key, pieceId: id, finish: "fabric", hems: [], placement, part,
      edges: [
        ...sewn,
        { name: "end", points: [at(1, 0), at(1, 1)] },
        { name: "free", points: row(1, 0, 1) },
        { name: "start", points: [at(0, 0), at(0, 1)], isBackwards: true },
      ],
      lines: [{ points: [...outline, outline[0]], isCut: false }],
    },
    seams: base.map((edge, k): GarmentSeam => ({ a: [key, `sewn${k}`], b: [edge.piece, edge.edge] })),
  };
}
