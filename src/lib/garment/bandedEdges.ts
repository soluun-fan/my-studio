import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentPiece } from "@/types/garment";
import type { BandedEdge } from "./bandPiece";

/**
 * The open edge of a garment for a band to go round, from centre back over the left side. `order` names its edges as
 * [piece, edge]; each is drawn from the centre outwards, so every second one runs against the band.
 */
export function bandedEdges(pieces: GarmentPiece[], order: [string, string][]): BandedEdge[] {
  return order.map(([piece, edge], k) => {
    const points = pieces.find(({ key }) => key === piece)?.edges.find(({ name }) => name === edge)?.points;
    if (!points) throw new Error(`No edge ${piece}/${edge} to band`);
    return { piece, edge, length: polylineLength(points), isAgainst: k % 2 === 1 };
  });
}
