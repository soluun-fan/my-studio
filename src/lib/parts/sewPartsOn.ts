import { polylineLength } from "@/lib/pattern/polylineLength";
import type { PartEdge } from "@/types/addedPart";
import type { GarmentDesign, GarmentPiece, PartPanel, Placement } from "@/types/garment";
import type { DraftedPattern } from "@/types/pattern";
import { isAddedPartId } from "@/lib/pattern/isAddedPartId";
import { edgeOfPiece } from "./edgeOfPiece";
import { panelledRing } from "./panelledRing";
import { partPanelPiece } from "./partPanelPiece";
import { partRingEdges, type PartRing } from "./partRingEdges";
import { sewPatchOn } from "./sewPatchOn";

/** Room (m) between a part's panels laid out side by side when the garment is taken apart. */
const APART = 0.02;

/** Where a ring's panels lie when the garment is taken apart: with the pieces it is sewn to. The neckline's belong to no trunk piece, so arms push them out. */
function placementOf(base: GarmentPiece, edge: string, hang: PartPanel["hang"], on: string): Placement {
  const { placement } = base, points = edgeOfPiece(base, edge).points;
  const down = Math.max(...points.map(({ y }) => y)) - placement.at.y;
  if (placement.round.startsWith("arm")) return { ...placement, at: { x: 0, y: 0 }, y: placement.y + down };
  return { round: on === "neckline" ? "ring" : "trunk", turn: hang === "down" ? 0 : placement.turn, at: { x: 0, y: 0 }, y: placement.y - down, across: 1 };
}

/**
 * The garment with its generated parts cut out and sewn on, as the pattern drafted them (`PieceDraft.part`). An edge part goes round its
 * edge in equal panels, joined end to end into closed rings; the garment's edge is no longer hemmed. Piece keys start with the
 * part's id, which is every panel's `pieceId`: `part-1`, its second panel `part-1-2`; on sleeves and legs `part-1Left`, `part-1Left-2`.
 */
export function sewPartsOn(design: GarmentDesign, pattern: DraftedPattern): GarmentDesign {
  let { pieces, seams } = design;
  const ringsOf = new Map<string, PartRing[]>();
  for (const { id, part: cut } of pattern.pieces) {
    if (!isAddedPartId(id) || !cut) continue;
    if (cut.kind === "patch") { ({ pieces, seams } = sewPatchOn({ pieces, seams }, id, cut)); continue; }
    const isTier = cut.on.startsWith("part-"), own: PartRing[] = [];
    const rings = isTier ? ringsOf.get(cut.on) ?? [] : partRingEdges(pieces, cut.on as PartEdge, cut);
    for (const { side, edges } of rings) {
      const ring = `${id}${side}`, on = isTier ? `${cut.on}${side}` : undefined;
      const shared = panelledRing({ pieces, seams }, edges, cut.panels);
      const bases = new Map(shared.pieces.map((piece) => [piece.key, piece])), first = bases.get(shared.groups[0][0].piece)!;
      const hang = first.part?.hang ?? (cut.on === "neckline" ? "over" : cut.on === "waist" ? (first.key === "front" ? "out" : "over") : "down");
      const placement = first.part ? { ...first.placement, y: first.placement.y + (first.placement.round.startsWith("arm") ? 1 : -1) * (first.part.cut.depth / 100 + APART) } : placementOf(first, shared.groups[0][0].edge, hang, cut.on);
      const made = shared.groups.map((group, k, { length }) => partPanelPiece(id, k ? `${ring}-${k + 1}` : ring, { ring, ...(on && { on }), from: k / length, to: (k + 1) / length, cut, hang },
        { ...placement, at: { x: ((length - 1) / 2 - k) * (cut.free / 100 + APART) + (cut.radius === null ? cut.sewn / 200 : 0), y: 0 } }, group));
      const sewn = new Set(shared.groups.flat().map(({ piece, edge }) => `${piece}/${edge}`));
      pieces = [...shared.pieces.map((piece) => (piece.hems.length ? { ...piece, hems: piece.hems.filter((name) => !sewn.has(`${piece.key}/${name}`)) } : piece)), ...made.map(({ piece }) => piece)];
      seams = [...shared.seams, ...made.flatMap((one) => one.seams), ...made.map(({ piece }, k) => ({ a: [piece.key, "end"] as [string, string], b: [made[(k + 1) % made.length].piece.key, "start"] as [string, string] }))];
      own.push({ side, edges: made.map(({ piece }) => ({ piece: piece.key, edge: "free", length: polylineLength(edgeOfPiece(piece, "free").points), isAgainst: true })) });
    }
    ringsOf.set(id, own);
  }
  return { ...design, pieces, seams };
}
