import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { DraftedPattern, Point } from "@/types/pattern";
import { bandPiece } from "./bandPiece";
import { bandedEdges } from "./bandedEdges";

/**
 * A bomber's rib hem band (D-60), stretched round the hem from one front edge over the body's left and the back to the other, open at
 * centre front, where its ends are sewn to the zip or straps running on down it. `hemY`: the body hem's height (m). None when not drafted.
 */
export function jacketHemBand(pattern: DraftedPattern, bodies: GarmentPiece[], hemY: number): Pick<GarmentDesign, "pieces" | "seams"> {
  const drafted = pattern.pieces.find(({ id }) => id === "hemBand");
  if (!drafted) return { pieces: [], seams: [] };
  const [length, width] = (["bandLength", "bandWidth"] as const).map((of) => drafted.dimensions.find(({ kind }) => kind === of)!.value / 100);
  // The left front's hem runs from the side to the centre, against the band; the back's and the right front's run with it.
  const round = bandedEdges(bodies, [["frontLeft", "hemLeft"], ["back", "hem"], ["frontRight", "hemRight"]]).map((edge, k) => ({ ...edge, isAgainst: k === 0 }));
  const { piece, seams } = bandPiece({
    id: "hemBand", length, height: width / 2, y: hemY, isOpen: true,
    placement: { round: "ring", turn: 0, at: { x: 0, y: 0 }, y: hemY, across: 1 },
  }, round);
  // A band stands up from its seam; mirrored, this one hangs from the hem.
  const hang = ({ x, y }: Point): Point => ({ x, y: -y });
  return {
    pieces: [{
      ...piece, edges: piece.edges.map((edge) => ({ ...edge, points: edge.points.map(hang) })),
      lines: piece.lines.map((line) => ({ ...line, points: line.points.map(hang) })),
    }],
    seams: [...seams, { a: ["hemBand", "start"], b: ["placketUnder", "ribOuter"] }, { a: ["hemBand", "end"], b: ["placketOver", "ribOuter"] }],
  };
}
