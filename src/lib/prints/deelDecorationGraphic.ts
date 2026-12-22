import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import type { PhotoDecoration } from "@/types/photoDecoration";
import type { PatternPiece, Point } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";

/** Half the shoulders (cm) as the photo's scale takes it (D-82): on the deel's quarter, where its sleeve starts round the arm. */
const SHOULDER_CM = 19;

const clamp = (value: number, low: number, high: number) => (low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value)));

/** How far out from the centre line the body's cloth reaches at height `y` (the first crossing of the outline there), or its widest. */
function reachAt(net: Point[], y: number): number {
  const crossings = net.flatMap((a, k) => {
    const b = net[(k + 1) % net.length];
    if ((a.y - y) * (b.y - y) > 0 || a.y === b.y) return [];
    return [a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)];
  }).filter((x) => x > 1);
  return crossings.length ? Math.min(...crossings) : Math.max(...net.map(({ x }) => x));
}

/**
 * A decoration from a photo on the deel's cut-in-one body (D-84), frame cm of its quarter (x from the centre line, y down from the
 * shoulder fold): front or back as seen (`face`), the wearer's side (`side`; the quarter carries both, mirrored), across as far from
 * the centre as seen but inside the cloth at that height, down as the same share of the body from the shoulder to the hem; on a
 * sleeve, out along the sleeve from the shoulder as far as down the arm, across the middle of its front half.
 */
export function deelDecorationGraphic(piece: PatternPiece, { kind, spot, src }: PhotoDecoration, name: string): Omit<PieceGraphic, "id"> {
  const net = [piece.start, ...piece.outline.map(({ to }) => to)];
  const hem = Math.max(...net.map(({ y }) => y)), end = Math.max(...net.map(({ x }) => x));
  const width = clamp(spot.widthCm, GRAPHIC.smallestCm, 40), height = width * spot.aspect;
  const base = { piece: piece.id, name, src, width, aspect: spot.aspect, angle: 0, decoration: { kind }, side: spot.side };
  if (spot.region === "sleeve") {
    // The sleeve's depth at its end (the point at the end reaching lowest), its front half's middle half way down.
    const depth = Math.max(...net.filter(({ x }) => x > end - 1).map(({ y }) => y));
    return { ...base, face: "front", x: clamp(SHOULDER_CM + spot.downCm, SHOULDER_CM, end - width / 2), y: clamp(depth / 2, height / 2, depth - height / 2) };
  }
  const y = clamp(spot.downShare * hem, height / 2, hem - height / 2);
  const x = clamp(Math.abs(spot.acrossCm), 0, reachAt(net, y) - width / 2);
  return { ...base, face: spot.region === "back" ? "back" : "front", x, y };
}
