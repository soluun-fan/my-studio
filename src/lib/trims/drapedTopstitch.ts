import type { Point } from "@/types/pattern";
import { anchoredPoints } from "./anchoredPoints";
import { topstitchAnchors, type ClothLayout, type PieceCut } from "./topstitchAnchors";

export type { PieceCut } from "./topstitchAnchors";
/** A piece's cloth as drawn: its layout (`topstitchAnchors`) and where its points are now (`position`, m), with normals if known. */
export type ClothSurface = ClothLayout & { position: ArrayLike<number>; normal?: ArrayLike<number> };

/** A topstitch's rows drawn on one cloth piece as it is now (G3): `topstitchAnchors` put where the cloth is, in m. */
export function drapedTopstitch(surface: ClothSurface, rows: Point[][], piece: PieceCut): [number, number, number][][] {
  return topstitchAnchors(surface, rows, piece).map((run) => {
    const flat = anchoredPoints(run, surface.position, surface.normal);
    return run.map((_, i) => [flat[i * 3], flat[i * 3 + 1], flat[i * 3 + 2]] as [number, number, number]);
  });
}
