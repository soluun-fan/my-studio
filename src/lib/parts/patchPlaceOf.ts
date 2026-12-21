import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { PatchPart, PatchPlace } from "@/types/addedPart";
import type { DraftedPattern, PatternPiece, PieceId, Point } from "@/types/pattern";

/** A patch stays this far (cm) inside the piece's seams and off other patches, so each can be stitched round. */
const MARGIN = 1.2;
/** Smallest a patch is made to fit (cm), and the steps it slides and shrinks by. */
const SMALLEST = 3, SLIDES = 12, SHRINK = 0.85;

type Box = Pick<PatchPlace, "left" | "right" | "top" | "bottom">;
const isInside = (polygon: Point[], { x, y }: Point) => polygon.reduce((inside, a, i) => {
  const b = polygon[(i + polygon.length - 1) % polygon.length];
  return a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !inside : inside;
}, false);
const overlaps = (a: Box, b: Box) => a.left < b.right + MARGIN && b.left < a.right + MARGIN && a.top < b.bottom + MARGIN && b.top < a.bottom + MARGIN;

/** Points round a box, `MARGIN` outside it, about every centimetre. */
function round({ left, right, top, bottom }: Box): Point[] {
  const [l, r, t, b] = [left - MARGIN, right + MARGIN, top - MARGIN, bottom + MARGIN];
  const steps = Math.ceil(Math.max(r - l, b - t));
  return Array.from({ length: steps + 1 }, (_, k) => k / steps).flatMap((s) => [
    { x: l + (r - l) * s, y: t }, { x: l + (r - l) * s, y: b }, { x: l, y: t + (b - t) * s }, { x: r, y: t + (b - t) * s },
  ]);
}

/**
 * Where a patch is sewn (`PatchPlace`): its middle at the shares asked for across the whole front or back (opened out; two trouser legs
 * side by side) and down it. One that would cross a seam, an opening or another patch slides towards the piece's middle, then shrinks,
 * until it fits. Undefined when there is no room or no such piece.
 */
export function patchPlaceOf(part: Pick<PatchPart, "on" | "at" | "width" | "depth">, { pieces }: Pick<DraftedPattern, "pieces">, taken: readonly PatchPlace[]): PatchPlace | undefined {
  const ids: PieceId[] = part.on === "front" ? ["front", "skirtFront", "pantsFront"] : ["back", "skirtBack", "pantsBack"];
  const piece = ids.map((id) => pieces.find((one) => one.id === id)).find((one): one is PatternPiece => one !== undefined);
  if (!piece) return undefined;
  const polygon = flattenOutline(piece.start, piece.outline).points, isLegs = piece.cut === "pair";
  const xs = polygon.map(({ x }) => x), ys = polygon.map(({ y }) => y);
  const reach = Math.max(...xs), [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  // The wearer's right half or leg is the drafted one mirrored: x is read on the drafted half.
  const leg = isLegs ? (part.at.x < 0.5 ? "Right" as const : "Left" as const) : undefined;
  const wanted = { x: isLegs ? Math.abs(part.at.x * 2 - 1) * reach : (part.at.x * 2 - 1) * reach, y: top + part.at.y * (bottom - top) };
  const middle = { x: isLegs ? (Math.min(...xs) + reach) / 2 : 0, y: (top + bottom) / 2 };
  // The fold itself is no edge: a hair off it counts as inside.
  const own = pieces.find(({ id }) => id === "pocket") && piece.id === "front" ? piece.guides?.slice(-4) ?? [] : [];
  const pocket: Box[] = own.length ? [{ left: Math.min(...own.map(({ from }) => from.x)), right: Math.max(...own.map(({ from }) => from.x)), top: Math.min(...own.map(({ from }) => from.y)), bottom: Math.max(...own.map(({ from }) => from.y)) }] : [];
  const others: Box[] = [...pocket, ...taken.filter((place) => place.piece === piece.id && place.leg === leg)];
  for (let share = 1; part.width * share >= SMALLEST && part.depth * share >= SMALLEST; share *= SHRINK) {
    for (let slide = 0; slide <= SLIDES; slide++) {
      const x = wanted.x + ((middle.x - wanted.x) * slide) / SLIDES, y = wanted.y + ((middle.y - wanted.y) * slide) / SLIDES;
      const box = { left: x - (part.width * share) / 2, right: x + (part.width * share) / 2, top: y - (part.depth * share) / 2, bottom: y + (part.depth * share) / 2 };
      const fits = round(box).every((point) => isInside(polygon, { x: isLegs ? point.x : Math.max(1e-6, Math.abs(point.x)), y: point.y }));
      if (fits && !others.some((other) => overlaps(box, other))) return { kind: "patch", piece: piece.id as PieceId, ...(leg && { leg }), ...box };
    }
  }
  return undefined;
}
