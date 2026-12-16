import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern } from "@/types/pattern";
import { bandPiece } from "./bandPiece";

/** The band's start lies this far (m) outside the shoulder tip on the arm, as a sleeve cap's top does, for the threads to pull in. */
const OUTSIDE_TIP = 0.02;

/**
 * The sleeveless dress's armhole bindings (D-45), one ring per armhole, sewn as its pattern says: from the underarm (where the side
 * seam crosses its ends) up the back armhole, over the shoulder (its notch) and down the front, its drafted length (85 % of the
 * armhole) shared out in proportion to each edge. Each starts wrapped round its arm near the shoulder; none when the pattern has
 * no armhole band.
 */
export function armholeBandPieces(pattern: DraftedPattern, { arms }: Mannequin, bodices: GarmentPiece[]): Pick<GarmentDesign, "pieces" | "seams"> {
  const drafted = pattern.pieces.find(({ id }) => id === "armholeBand");
  if (!drafted) return { pieces: [], seams: [] };
  const length = drafted.dimensions.find(({ kind }) => kind === "bandLength")!.value / 100;
  // Cut twice as wide and folded lengthways, like the neckband: it stands its finished width.
  const height = drafted.dimensions.find(({ kind }) => kind === "bandWidth")!.value / 2 / 100;
  const front = bodices.find(({ key }) => key === "front")!;
  const tipX = Math.max(...front.edges.find(({ name }) => name === "shoulderLeft")!.points.map(({ x }) => x));
  const pieces: GarmentPiece[] = [], seams: GarmentDesign["seams"] = [];
  for (const { side, joint, elbow, radii } of arms) {
    const name = side === 1 ? "Left" : "Right";
    const edgeOf = (piece: string, edge: string) => bodices.find(({ key }) => key === piece)!.edges.find((candidate) => candidate.name === `${edge}${name}`)!;
    // Every armhole edge is drawn from the shoulder down to the underarm: up the back runs against them, down the front with them.
    const banded = ([["back", "armholeLow", true], ["back", "armholeTop", true], ["front", "armholeTop", false], ["front", "armholeLow", false]] as const)
      .map(([piece, edge, isAgainst]) => ({ piece, edge: `${edge}${name}`, length: polylineLength(edgeOf(piece, edge).points), isAgainst }));
    const down = elbow.clone().sub(joint).normalize();
    const outsideX = Math.abs(joint.x) + radii.deltoid * Math.hypot(down.y, down.z);
    const y = (tipX + OUTSIDE_TIP - outsideX) / Math.abs(down.x);
    const band = bandPiece({
      id: "armholeBand", key: `armholeBand${name}`, length, height, y,
      // Its start (the underarm) on the inside of the arm.
      placement: { round: side === 1 ? "armLeft" : "armRight", turn: Math.PI, at: { x: 0, y: 0 }, y, across: 1 },
    }, banded);
    // On an arm, pattern y runs down it (a sleeve's hem hangs below its cap), but a band stands towards −y (up, off a neckline):
    // mirrored, its free edge stands out down the arm instead of into the bodice.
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
