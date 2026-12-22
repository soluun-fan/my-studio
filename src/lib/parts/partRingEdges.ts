import { edgeOfPiece } from "@/lib/parts/edgeOfPiece";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { PartCut, PartEdge } from "@/types/addedPart";
import type { GarmentPiece } from "@/types/garment";

/** One stretch of a ring a part is sewn round, in walking order; `isAgainst`: the edge is drawn the other way. */
export type RingEdge = { piece: string; edge: string; length: number; isAgainst: boolean };
/** A closed ring of edges a part is sewn round: `side` names it where a garment has two (sleeves, legs). */
export type PartRing = { side: "" | "Left" | "Right"; edges: RingEdge[] };

const NAMES: Record<PartEdge, string[]> = {
  neckline: ["neckLeft", "neckRight", "topLeft", "topRight", "neck"], armhole: [], waist: ["waistLeft", "waistRight"], hem: ["hem"], sleeveHem: ["hem"],
};
const meanX = ({ points }: { points: { x: number }[] }) => points.reduce((sum, { x }) => sum + x, 0) / points.length;

/**
 * The rings a garment's edge makes on its cut pieces, each walked from the body's right over the front to its left and back round
 * behind: the way pattern x runs on every piece (`placement.across`), so a part's panels lie the same way round. A raglan's sleeves
 * reach the neckline between front and back.
 */
export function partRingEdges(pieces: readonly GarmentPiece[], on: PartEdge, { rings }: Pick<PartCut, "rings">): PartRing[] {
  if (on === "armhole") return armholeRings(pieces);
  const isBodice = (piece: GarmentPiece) => piece.key === "front" || piece.key === "back";
  const isBottom = (piece: GarmentPiece) => /^(skirt|pants)(Front|Back)/.test(piece.key);
  const hasEdge = (piece: GarmentPiece, names: string[]) => piece.edges.some(({ name }) => names.includes(name));
  let names = NAMES[on], used = pieces.filter((piece) => isBodice(piece) && hasEdge(piece, names));
  if (on === "waist" && !used.length) { names = ["top", "topLeft", "topRight"]; used = pieces.filter(isBottom); }
  if (on === "hem") { const bottoms = pieces.filter(isBottom); if (bottoms.length) used = bottoms; }
  if (on === "sleeveHem") {
    const cuffs = pieces.filter(({ key }) => /^cuff(Left|Right)$/.test(key));
    if (cuffs.length) { names = ["top"]; used = cuffs; } else used = pieces.filter(({ key }) => /^sleeve(Left|Right)$/.test(key));
  }
  const ringEdges = (members: GarmentPiece[]) => {
    const walked = (piece: GarmentPiece): RingEdge[] => piece.edges.filter(({ name }) => names.includes(name))
      .sort((a, b) => (meanX(a) - meanX(b)) * piece.placement.across)
      .map(({ name, points }) => ({ piece: piece.key, edge: name, length: polylineLength(points), isAgainst: (points.at(-1)!.x - points[0].x) * piece.placement.across < 0 }));
    const fronts = members.filter(({ placement }) => placement.turn === 0 || on === "sleeveHem"), backs = members.filter((piece) => !fronts.includes(piece));
    const inOrder = (side: GarmentPiece[]) => side.flatMap((piece) => walked(piece).map((edge) => ({ edge, x: piece.placement.across * (meanX(edgeOfPiece(piece, edge.edge)) - piece.placement.at.x) }))).sort((a, b) => a.x - b.x).map(({ edge }) => edge);
    const raglan = (side: "Left" | "Right"): RingEdge[] => pieces.filter(({ key, edges }) => on === "neckline" && key === `sleeve${side}` && edges.some(({ name }) => name === "neck"))
      .map((piece) => ({ piece: piece.key, edge: "neck", length: polylineLength(edgeOfPiece(piece, "neck").points), isAgainst: side === "Left" }));
    return [...inOrder(fronts), ...raglan("Left"), ...inOrder(backs), ...raglan("Right")];
  };
  if (rings === 1) return used.length ? [{ side: "", edges: ringEdges(used) }] : [];
  return (["Left", "Right"] as const).flatMap((side) => { const members = used.filter(({ key }) => key.endsWith(side)); return members.length ? [{ side, edges: ringEdges(members) }] : []; });
}

/**
 * Each armhole as its binding is sewn (`armholeBandPieces`): from the underarm up the back, over the shoulder and down the front. Its
 * edges are drawn from the shoulder down, so the back's run against the walk.
 */
function armholeRings(pieces: readonly GarmentPiece[]): PartRing[] {
  const walk = [["back", "armholeLow", true], ["back", "armholeTop", true], ["front", "armholeTop", false], ["front", "armholeLow", false]] as const;
  return (["Left", "Right"] as const).flatMap((side) => {
    const edges = walk.flatMap(([key, name, isAgainst]) => {
      const edge = pieces.find((piece) => piece.key === key)?.edges.find((one) => one.name === `${name}${side}`);
      return edge ? [{ piece: key, edge: edge.name, length: polylineLength(edge.points), isAgainst }] : [];
    });
    return edges.length === walk.length ? [{ side, edges }] : [];
  });
}
