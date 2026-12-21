import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { DraftedPattern } from "@/types/pattern";
import { bandPiece } from "./bandPiece";

/**
 * A tee's rib cuffs (E1), one ring per sleeve, sewn to its hem: drafted `RIB_CUFF.share` of it, folded, so it stands half its cut
 * depth. Each starts round its arm at the sleeve's hem, its join on the inside of the arm where the underarm seam ends.
 * None when the pattern has no cuff.
 */
export function cuffPieces(pattern: DraftedPattern, sleeves: GarmentPiece[]): Pick<GarmentDesign, "pieces" | "seams"> {
  const drafted = pattern.pieces.find(({ id }) => id === "cuff");
  if (!drafted) return { pieces: [], seams: [] };
  const length = drafted.dimensions.find(({ kind }) => kind === "bandLength")!.value / 100;
  const height = drafted.dimensions.find(({ kind }) => kind === "bandWidth")!.value / 2 / 100;
  const pieces: GarmentPiece[] = [], seams: GarmentDesign["seams"] = [];
  for (const sleeve of sleeves) {
    const hem = sleeve.edges.find(({ name }) => name === "hem")!;
    const name = sleeve.key.replace("sleeve", ""), y = sleeve.placement.y + hem.points[0].y - sleeve.placement.at.y;
    const band = bandPiece({
      id: "cuff", key: `cuff${name}`, length, height, y,
      placement: { ...sleeve.placement, turn: Math.PI, y, across: -1 },
    }, [{ piece: sleeve.key, edge: "hem", length: polylineLength(hem.points), isAgainst: false }]);
    // On an arm pattern y runs down it, but a band stands towards −y: mirrored, the cuff hangs on down the arm past the hem.
    const flip = ({ x, y: down }: { x: number; y: number }) => ({ x, y: -down });
    pieces.push({
      ...band.piece,
      edges: band.piece.edges.map((edge) => ({ ...edge, points: edge.points.map(flip) })),
      lines: band.piece.lines?.map((line) => ({ ...line, points: line.points.map(flip) })),
    });
    seams.push(...band.seams);
  }
  return { pieces, seams };
}
