import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import { DRAPE_PIECE_FINENESS } from "./drapePieceFineness";
import type { MeshedPanel, SeamThreads } from "@/types/drape";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { weldPanels } from "@/lib/drape/weldPanels";
import { outlineOf } from "./outlineOf";
import { constructionOutline } from "./constructionOutline";
import { markSegments } from "./markSegments";

/** A garment cut out and meshed. `panels` know the particle of each point once sewn; `first` is where a piece's own points start while it is still loose. */
export type CutGarment = { panels: MeshedPanel[]; first: number[]; looseCount: number; sewnCount: number; threads: SeamThreads; edges: Record<string, number[]>[]; spacing: number };

/**
 * Meshes every piece about `spacing` (m) fine, narrow bands and sleeves finer (`DRAPE_PIECE_FINENESS`). Edges sewn together get the same number of points (the longer one decides), so
 * a seam is a thread from point to point, and a long edge on a short one gathers evenly.
 */
export function cutGarment({ pieces, seams }: GarmentDesign, spacing: number, fineness = DRAPE_PIECE_FINENESS): CutGarment {
  const spacingOf = ({ pieceId }: GarmentPiece) => spacing * ((isFreePieceId(pieceId) ? undefined : fineness[pieceId]) ?? 1);
  const counts = new Map<string, number>();
  for (const piece of pieces) {
    const own = spacingOf(piece);
    for (const edge of piece.edges) counts.set(`${piece.key}/${edge.name}`, Math.max(1, Math.ceil(polylineLength(edge.points) / own - 1e-6)));
    for (const mark of piece.marks ?? []) counts.set(`${piece.key}/mark:${mark.name}`, markSegments(mark.points, own));
  }
  // Edges sewn in chains settle on one number after a few rounds.
  for (let isChanging = true; isChanging;) {
    isChanging = false;
    for (const { a, b } of seams) {
      const [one, other] = [a.join("/"), b.join("/")], most = Math.max(counts.get(one) ?? 0, counts.get(other) ?? 0);
      if (counts.get(one) === most && counts.get(other) === most) continue;
      counts.set(one, most).set(other, most);
      isChanging = true;
    }
  }
  const outlines = pieces.map((piece) => constructionOutline(piece, outlineOf(piece, (edge) => counts.get(`${piece.key}/${edge}`)!), spacingOf(piece)));
  const { panels, particleCount } = weldPanels(outlines, seams, pieces.map(spacingOf));
  const first: number[] = [];
  let looseCount = 0;
  for (const panel of panels) { first.push(looseCount); looseCount += panel.points.length; }
  const points = ([key, edge]: [string, string]) => {
    const k = outlines.findIndex((outline) => outline.key === key);
    return outlines[k].edges[edge].map((local) => first[k] + local);
  };
  const darts = pieces.flatMap((piece) => (piece.darts ?? []).map((dart) => ({
    a: [piece.key, `dart:${dart.name}:a`] as [string, string],
    b: [piece.key, `dart:${dart.name}:b`] as [string, string],
  })));
  const sewnLines = [...seams, ...darts];
  return {
    panels, first, looseCount, sewnCount: particleCount, edges: outlines.map((outline) => outline.edges), spacing,
    threads: { a: Uint32Array.from(sewnLines.flatMap((seam) => points(seam.a))), b: Uint32Array.from(sewnLines.flatMap((seam) => points(seam.b))) },
  };
}
