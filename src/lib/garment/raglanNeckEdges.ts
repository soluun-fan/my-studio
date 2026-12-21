import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentPiece } from "@/types/garment";
import type { BandedEdge } from "./bandPiece";

/**
 * A raglan tee's neckline for its band (E1), from centre back over the left side: the back's, the left sleeve's top, the front's,
 * then the right side the other way round. A bodice's neck is drawn from its centre out; a sleeve's top from its back to its front,
 * so on the left it runs with the band and on the right against it.
 */
export function raglanNeckEdges(bodices: GarmentPiece[], sleeves: GarmentPiece[]): BandedEdge[] {
  const order: [string, string, boolean][] = [
    ["back", "neckLeft", false], ["sleeveLeft", "neck", false], ["front", "neckLeft", true],
    ["front", "neckRight", false], ["sleeveRight", "neck", true], ["back", "neckRight", true],
  ];
  return order.map(([piece, edge, isAgainst]) => {
    const points = [...bodices, ...sleeves].find(({ key }) => key === piece)?.edges.find(({ name }) => name === edge)?.points;
    if (!points) throw new Error(`No edge ${piece}/${edge} to band`);
    return { piece, edge, length: polylineLength(points), isAgainst };
  });
}
