import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern } from "@/types/pattern";
import { flatLines } from "./flatLines";
import { pieceEdges } from "./pieceEdges";

const SLEEVE = [
  { name: "capBack", isBackwards: true, split: ["capBackTop", "capBackLow"] as [string, string] },
  { name: "capFront", split: ["capFrontTop", "capFrontLow"] as [string, string] },
  { name: "underarmFront" }, { name: "hem" }, { name: "underarmBack", isBackwards: true },
];
/** A raglan sleeve (E1): up its back to the neck, across the neck, down its front to the underarm, then as a set-in one. */
const RAGLAN = [
  { name: "raglanBack", isBackwards: true }, { name: "raglanBack", isBackwards: true }, { name: "neck" },
  { name: "raglanFront" }, { name: "raglanFront" }, { name: "underarmFront" }, { name: "hem" }, { name: "underarmBack", isBackwards: true },
];
/** A raglan sleeve starts this much (m) further off its arm: its top reaches in past the shoulder, close to the bodice. */
const RAGLAN_OUT = 0.01;
/** The cap's top starts this far (m) outside the garment's shoulder tip, for the threads to pull in. */
const OUTSIDE_TIP = 0.02;

/** Both sleeves, each round its arm, set into the armholes of `front` and the back; none when the pattern has no sleeve. */
export function sleevePieces(pattern: DraftedPattern, { arms }: Mannequin, front: GarmentPiece): Pick<GarmentDesign, "pieces" | "seams"> {
  const piece = pattern.pieces.find(({ id }) => id === "sleeve");
  if (!piece) return { pieces: [], seams: [] };
  // A raglan sleeve has a neck edge (tagged in its draft), a set-in one none.
  const isRaglan = piece.outline.some(({ edge }) => edge === "neck");
  // A raglan bodice has no shoulder: its sleeve's shoulder tip (a shoulder's length down its overarm) starts at the arm's outside.
  const shoulder = front.edges.find(({ name }) => name === "shoulderLeft");
  const tipAt = isRaglan ? piece.dimensions.find(({ kind }) => kind === "length")!.from.y / 100 : 0;
  const pieces: GarmentPiece[] = [], seams: GarmentSeam[] = [];
  // A cuffed sleeve's hem is a seam to its cuff, not a turned-up hem.
  const hems = pattern.pieces.some(({ id }) => id === "cuff") ? [] : ["hem"];
  for (const { side, joint, elbow, radii } of arms) {
    const name = side === 1 ? "Left" : "Right", key = `sleeve${name}`;
    const down = elbow.clone().sub(joint).normalize();
    // The arm's outside lies a radius off its axis; where that passes the shoulder tip, the cap begins.
    const outsideX = Math.abs(joint.x) + radii.deltoid * Math.hypot(down.y, down.z);
    const tipX = shoulder ? Math.max(...shoulder.points.map(({ x }) => x)) : outsideX;
    pieces.push({
      key, pieceId: "sleeve", edges: pieceEdges(piece, isRaglan ? RAGLAN : SLEEVE), finish: "fabric", hems, lines: flatLines(piece),
      placement: { round: side === 1 ? "armLeft" : "armRight", turn: 0, at: { x: 0, y: tipAt }, y: (tipX + OUTSIDE_TIP - outsideX) / Math.abs(down.x), across: 1, ...(isRaglan && { out: RAGLAN_OUT }) },
    });
    if (isRaglan) seams.push({ a: ["front", `raglan${name}`], b: [key, "raglanFront"] }, { a: ["back", `raglan${name}`], b: [key, "raglanBack"] });
    else for (const part of ["Top", "Low"]) {
      seams.push({ a: ["front", `armhole${part}${name}`], b: [key, `capFront${part}`] }, { a: ["back", `armhole${part}${name}`], b: [key, `capBack${part}`] });
    }
    seams.push({ a: [key, "underarmFront"], b: [key, "underarmBack"] });
  }
  return { pieces, seams };
}
