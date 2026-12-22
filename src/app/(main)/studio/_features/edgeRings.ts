import type { AddedPart, AddedPartId, PartEdge } from "@/types/addedPart";
import type { EdgeRing, ShownPiece, Vec3 } from "@/types/shaping";
import { outlinePoints } from "./outlinePoints";
import { piecePoints } from "./piecePoints";
import { ringAround } from "./ringAround";
import { sleeveHang } from "./sleeveHang";

export type EdgeRings = Partial<Record<PartEdge | AddedPartId, EdgeRing[]>>;

const DOWN: Vec3 = [0, -1, 0];
/** Down and out along a relaxed arm, on the body's left (x > 0) and right. */
const OUT_LEFT: Vec3 = [0.45, -0.89, 0], OUT_RIGHT: Vec3 = [-0.45, -0.89, 0];
const isRing = (ring: EdgeRing | null): ring is EdgeRing => ring !== null;
/** Cloth this near (m) the waist's height is its edge, on a dress cut in one. */
const WAIST_BAND = 0.015;

/**
 * Where each edge of the garment on screen runs (trousers and sleeves have two), read off its cloth, so guides and previews sit on
 * it as it hangs. A generated part already sewn on gives its own free edge under its id, for a tier below it.
 */
export function edgeRings(pieces: ShownPiece[], parts: AddedPart[], waistY: number): EdgeRings {
  const of = (...ids: string[]) => pieces.filter(({ pieceId }) => ids.includes(pieceId));
  const pointsOf = (some: ShownPiece[]) => some.flatMap((piece) => outlinePoints(piece).points);
  const sides = (points: Vec3[]) => [points.filter(([x]) => x >= 0), points.filter(([x]) => x < 0)];
  const down = (points: Vec3[]) => [ringAround(points, DOWN)].filter(isRing);

  const top = of("front", "back"), skirt = of("skirtFront", "skirtBack"), legs = of("pantsFront", "pantsBack"), band = of("waistband");
  const sleeves = of("sleeve").map((sleeve) => ({ sleeve, hangs: sleeveHang(sleeve) }));
  const cuffs = of("cuff");
  const sleeveEnds = sleeves.map(({ sleeve, hangs }) => {
    const side = Math.sign(piecePoints(sleeve)[0]?.[0] ?? 1);
    const cuff = cuffs.filter((one) => Math.sign(piecePoints(one)[0]?.[0] ?? 1) === side);
    return { side, hangs, ring: ringAround(endOf(cuff[0] ?? sleeve), hangs) };
  });
  const rings: EdgeRings = {
    neckline: down(pointsOf(of("neckband", "topBand"))),
    hem: legs.length > 0 ? sides(pointsOf(legs)).flatMap((leg) => down(low(leg))) : down(low(pointsOf(skirt.length > 0 ? skirt : top))),
    sleeveHem: sleeveEnds.map(({ ring }) => ring).filter(isRing),
    // A sleeveless armhole's binding, each seen along the arm it goes round (D-67).
    armhole: sides(pointsOf(of("armholeBand"))).map((points, k) => ringAround(points, k === 0 ? OUT_LEFT : OUT_RIGHT)).filter(isRing),
    waist: band.length > 0 ? down(pointsOf(band)) : skirt.length > 0 ? down(low(pointsOf(top))) : down(top.flatMap(piecePoints).filter(([, y]) => Math.abs(y - waistY) < WAIST_BAND)),
  };
  for (const part of parts) {
    const own = of(part.id), above = rings[part.on as PartEdge | AddedPartId];
    if (part.kind !== "edge" || own.length === 0 || !above) continue;
    const points = pointsOf(own);
    rings[part.id] = (above.length > 1 ? above.map((ring) => ringAround(points.filter(([x]) => Math.sign(x) === Math.sign(ring.centre[0])), ring.hangs)) : [ringAround(points, above[0]?.hangs ?? DOWN)]).filter(isRing);
  }
  return rings;
}

/** The lowest part of a body tube: its middle is the hem's, not the chest's. */
function low(points: Vec3[]): Vec3[] {
  const [bottom, top] = points.reduce(([a, b], [, y]) => [Math.min(a, y), Math.max(b, y)], [Infinity, -Infinity]);
  return points.filter(([, y]) => y < bottom + Math.max(0.12, (top - bottom) * 0.3));
}

/** A sleeve's last centimetres, found in its pattern: its cap must not pull the ring's middle up the arm. */
function endOf(sleeve: ShownPiece): Vec3[] {
  const { points, up } = outlinePoints(sleeve), lowest = Math.min(...up);
  return points.filter((_, i) => up[i] < lowest + 0.03);
}
