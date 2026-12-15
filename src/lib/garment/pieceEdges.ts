import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { PieceEdge } from "@/types/garment";
import type { PatternPiece, Point } from "@/types/pattern";
import { splitAtNotch } from "./splitAtNotch";

/**
 * How one outline segment is named. `isBackwards`: it is sewn against the direction it is drawn. `split`: its two parts
 * above and below the notch on it, in sewing order. The same name on neighbouring segments makes one edge.
 */
export type EdgeName = { name: string; isBackwards?: boolean; split?: [string, string] };

type DrawnEdge = { edge: EdgeName; points: Point[] };
/** What edges are read from: a drafted piece, or one drawn by hand. */
type EdgedShape = Pick<PatternPiece, "start" | "outline" | "notches" | "cut">;

const toMetres = (points: Point[], mirror: 1 | -1) => points.map((point) => ({ x: (point.x * mirror) / 100, y: point.y / 100 }));

/** The drawn outline (cm) as named edges in drawing order; segments on the fold are left out. */
function drawnEdges(piece: EdgedShape, names: EdgeName[]): DrawnEdge[] {
  const edges: DrawnEdge[] = [];
  let from = piece.start, k = 0;
  for (const segment of piece.outline) {
    const points = segment.kind === "line" ? [from, segment.to] : sampleCubic(from, segment.c1, segment.c2, segment.to, 48);
    from = segment.to;
    if (segment.onFold) continue;
    // A segment split by an added point (`continues`) is one edge with the part after it: one name for both.
    const edge = names[k];
    if (!segment.continues) k++;
    const last = edges.at(-1);
    if (last?.edge.name === edge.name) last.points.push(...points.slice(1));
    else edges.push({ edge, points });
  }
  return edges.flatMap(({ edge, points }): DrawnEdge[] => {
    if (!edge.split) return [{ edge, points }];
    const sewn = edge.isBackwards ? points.slice().reverse() : points;
    const found = splitAtNotch(sewn, piece.notches);
    const middle = Math.floor(sewn.length / 2);
    const halves = (found.length === 2 ? found : [sewn.slice(0, middle + 1), sewn.slice(middle)])
      .map((half, part) => ({ edge: { name: edge.split![part], isBackwards: edge.isBackwards }, points: edge.isBackwards ? half.slice().reverse() : half }));
    return edge.isBackwards ? halves.reverse() : halves;
  });
}

/**
 * A cut piece's outline as named edges (m), each in the direction it is sewn. A piece cut on the fold opens out: its edges get
 * `Left` (pattern x > 0) and `Right`, except those meeting at the fold, which become one. `isMirrored` is the second of a pair.
 */
export function pieceEdges(piece: EdgedShape, names: EdgeName[], isMirrored = false): PieceEdge[] {
  const drawn = drawnEdges(piece, names);
  const edgeOf = ({ edge, points }: (typeof drawn)[number], mirror: 1 | -1, suffix = ""): PieceEdge => {
    const metres = toMetres(points, mirror);
    return { name: edge.name + suffix, points: edge.isBackwards ? metres.reverse() : metres, isBackwards: edge.isBackwards };
  };
  if (piece.cut !== "fold") return drawn.map((edge) => edgeOf(edge, isMirrored ? -1 : 1));
  // The fold runs from the outline's end back to its start, so the last edge meets its own mirror image there.
  const bottom = drawn.at(-1)!;
  const whole = { name: bottom.edge.name, points: [...toMetres(bottom.points, 1), ...toMetres(bottom.points, -1).reverse().slice(1)] };
  const sides = drawn.slice(0, -1);
  return [
    ...sides.map((edge) => edgeOf(edge, 1, "Left")),
    whole,
    ...sides.slice().reverse().map((edge) => { const other = edgeOf(edge, -1, "Right"); return { ...other, isBackwards: !other.isBackwards }; }),
  ];
}
