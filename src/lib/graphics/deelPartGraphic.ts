import type { PieceGraphic } from "@/types/pieceGraphic";

/** The deel's 3D parts drawn from its cut-in-one body (`deelBody`), by part key: which layer each is, and its side for a sleeve. */
const PARTS: Readonly<Record<string, { face: "front" | "back"; side?: "left" | "right" }>> = {
  deelBack: { face: "back" },
  deelOuterFront: { face: "front" },
  deelInnerFront: { face: "front" },
  deelSleeveOuter: { face: "front", side: "left" },
  deelSleeveInner: { face: "front", side: "right" },
  deelSleeveBackLeft: { face: "back", side: "left" },
  deelSleeveBackRight: { face: "back", side: "right" },
};

/**
 * A graphic placed on the deel's body quarter (`deelBody`, frame cm: x from the centre line, y down from the shoulder fold) as it
 * lies on one of the 3D parts drawn from it (D-83), in that part's own frame, or null when the part does not carry it. Every part
 * is laid out from the same quarter (`deelQuarter`, m): the back and fronts with the wearer's right half mirrored (x < 0), the
 * sleeves along the arm with x as on the quarter for both arms. So a graphic on the front (`face`, default) goes on both fronts,
 * the outer one with its энгэр flap and the inner one under it, each showing only where its own cloth is; one on the wearer's right
 * (`side`; default the left, as the quarter is drawn) is moved to x < 0 there, its turn mirrored, so its picture is not reversed.
 */
export function deelPartGraphic(graphic: PieceGraphic, partKey: string): PieceGraphic | null {
  const part = PARTS[partKey];
  if (!part || part.face !== (graphic.face ?? "front")) return null;
  const side = graphic.side ?? "left";
  if (part.side) return part.side === side ? graphic : null;
  return side === "left" ? graphic : { ...graphic, x: -graphic.x, angle: -graphic.angle };
}
