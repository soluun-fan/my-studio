import type { PieceEdge } from "@/types/garment";

/**
 * A bodice opened from the fold has one `waist` edge running across from its left side to its right. A skirt sewn on has
 * a top edge on each side of the centre, drawn outwards, so the waist is cut at the centre into `waistLeft` and
 * `waistRight`, each drawn outwards to match (the left half is walked backwards to keep the outline's order).
 */
export function splitWaistEdge(edges: PieceEdge[]): PieceEdge[] {
  return edges.flatMap((edge): PieceEdge[] => {
    if (edge.name !== "waist") return [edge];
    const centre = Math.floor(edge.points.length / 2);
    return [
      { name: "waistLeft", points: edge.points.slice(0, centre + 1).reverse(), isBackwards: true },
      { name: "waistRight", points: edge.points.slice(centre) },
    ];
  });
}
