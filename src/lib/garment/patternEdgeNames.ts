import type { PatternPiece } from "@/types/pattern";
import type { EdgeName } from "./pieceEdges";
import { taggedEdgeNames } from "./taggedEdgeNames";
const SLEEVE: EdgeName[] = [
  { name: "capBack", isBackwards: true, split: ["capBackTop", "capBackLow"] },
  { name: "capFront", split: ["capFrontTop", "capFrontLow"] },
  { name: "underarmFront" }, { name: "hem" }, { name: "underarmBack", isBackwards: true },
];
const LEG = ["top", "side", "hem", "inseam", "crotch"].map((name) => ({ name }));
const PANEL = ["top", "side", "side", "hem"].map((name) => ({ name }));
export function patternEdgeNames(piece: PatternPiece): EdgeName[] {
  if (piece.id === "sleeve") return SLEEVE;
  if (piece.id === "pantsFront" || piece.id === "pantsBack") return LEG;
  if (!piece.outline.some((segment) => segment.edge)) return PANEL;
  return taggedEdgeNames(piece);
}
