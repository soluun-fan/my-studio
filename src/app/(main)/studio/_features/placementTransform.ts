import type { PatternPiece, PiecePlacement } from "@/types/pattern";
import { pieceCentre } from "./pieceCentre";

/** The SVG transform that lays a piece where it was moved, turned and flipped by hand; empty when it lies as drafted. */
export function placementTransform(piece: PatternPiece, placement: PiecePlacement | undefined): string {
  if (!placement) return "";
  const { x, y } = pieceCentre(piece);
  const flip = placement.flip ? ` translate(${x} 0) scale(-1 1) translate(${-x} 0)` : "";
  return `translate(${placement.x} ${placement.y}) rotate(${placement.rotation} ${x} ${y})${flip}`;
}
