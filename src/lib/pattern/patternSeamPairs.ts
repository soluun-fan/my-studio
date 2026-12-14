import { pieceEdges } from "@/lib/garment/pieceEdges";
import { patternEdgeNames } from "@/lib/garment/patternEdgeNames";
import { splitWaistEdge } from "@/lib/garment/splitWaistEdge";
import type { GarmentSeam, PieceEdge } from "@/types/garment";
import type { DraftedPattern, PieceId, Point } from "@/types/pattern";
import { polylineLength } from "./polylineLength";
export type PatternSeamEdge = { key: string; pieceId: PieceId; edge: string; points: Point[]; length: number };
export type PatternSeamPair = { seam: GarmentSeam; a: PatternSeamEdge; b: PatternSeamEdge };
/** Existing sewing topology, in piece-local cm. Mirrored cut copies share the drawn half/piece. */
export function patternSeamPairs(pattern: DraftedPattern): PatternSeamPair[] {
  const pieces = new Map<string, { id: PieceId; edges: PieceEdge[] }>();
  const seams: GarmentSeam[] = [];
  const join = (a: [string, string], b: [string, string]) => seams.push({ a, b });
  const bandId = pattern.pieces.find((p) => ["neckband", "topBand", "waistband"].includes(p.id))?.id;
  for (const piece of pattern.pieces) {
    if (piece.id === bandId || piece.id === "sash") continue;
    const edges = splitWaistEdge(pieceEdges(piece, patternEdgeNames(piece)));
    for (const suffix of piece.cut === "pair" ? ["Left", "Right"] : [""]) pieces.set(piece.id + suffix, { id: piece.id, edges });
  }
  const top = pieces.has("front"), pants = pieces.has("pantsFrontLeft");
  const off = pieces.get("front")?.edges.some((e) => e.name === "topLeft");
  const bandOrder: [string, string][] = [];
  if (top) {
    for (const edge of off ? ["side"] : ["shoulder", "side"]) for (const side of ["Left", "Right"]) join(["front", edge + side], ["back", edge + side]);
    if (pieces.has("sleeveLeft")) for (const side of ["Left", "Right"]) {
      for (const half of ["Top", "Low"]) {
        join(["front", `armhole${half}${side}`], [`sleeve${side}`, `capFront${half}`]);
        join(["back", `armhole${half}${side}`], [`sleeve${side}`, `capBack${half}`]);
      }
      join([`sleeve${side}`, "underarmFront"], [`sleeve${side}`, "underarmBack"]);
    }
    const open = off ? "top" : "neck";
    bandOrder.push(["back", open + "Left"], ["front", open + "Left"], ["front", open + "Right"], ["back", open + "Right"]);
  }
  if (pants) {
    for (const side of ["Left", "Right"]) for (const edge of ["side", "inseam"]) join([`pantsFront${side}`, edge], [`pantsBack${side}`, edge]);
    for (const id of ["pantsFront", "pantsBack"]) join([id + "Left", "crotch"], [id + "Right", "crotch"]);
    bandOrder.push(["pantsBackLeft", "top"], ["pantsFrontLeft", "top"], ["pantsFrontRight", "top"], ["pantsBackRight", "top"]);
  }
  if (pieces.has("skirtFront")) {
    for (const side of ["Left", "Right"]) join(["skirtFront", "side" + side], ["skirtBack", "side" + side]);
    if (top) for (const id of ["front", "back"]) for (const side of ["Left", "Right"]) join([id, "waist" + side], [id === "front" ? "skirtFront" : "skirtBack", "top" + side]);
    else bandOrder.push(["skirtBack", "topLeft"], ["skirtFront", "topLeft"], ["skirtFront", "topRight"], ["skirtBack", "topRight"]);
  }
  if (bandId) {
    const band = pattern.pieces.find((p) => p.id === bandId)!;
    const length = band.outline[0].to.x / 100;
    const total = bandOrder.reduce((sum, [key, edge]) => sum + polylineLength(pieces.get(key)!.edges.find((e) => e.name === edge)!.points), 0);
    let walked = 0;
    const edges = bandOrder.map(([key, edge], index): PieceEdge => {
      const from = { x: walked / total * length, y: 0 };
      walked += polylineLength(pieces.get(key)!.edges.find((e) => e.name === edge)!.points);
      join([bandId, `part${index}`], [key, edge]);
      return { name: `part${index}`, points: [from, { x: walked / total * length, y: 0 }] };
    });
    // The draft shows the unfolded band. Its end seams are half this height when worn.
    const height = band.outline[1].to.y / 100;
    edges.push({ name: "start", points: [{ x: 0, y: 0 }, { x: 0, y: height }] }, { name: "end", points: [{ x: length, y: 0 }, { x: length, y: height }] });
    pieces.set(bandId, { id: bandId, edges });
    join([bandId, "start"], [bandId, "end"]);
  }
  const sash = pattern.pieces.find((p) => p.id === "sash");
  if (sash) {
    const width = sash.outline[0].to.x / 100, height = sash.outline[1].to.y / 100;
    pieces.set("sash", { id: "sash", edges: [{ name: "start", points: [{ x: 0, y: 0 }, { x: 0, y: height }] }, { name: "end", points: [{ x: width, y: 0 }, { x: width, y: height }] }] });
    join(["sash", "start"], ["sash", "end"]);
  }
  const drawn = ([key, edge]: [string, string]): PatternSeamEdge => {
    const piece = pieces.get(key)!, path = piece.edges.find((e) => e.name === edge)!;
    const folded = pattern.pieces.find((p) => p.id === piece.id)!.cut === "fold";
    const points = path.points.map(({ x, y }) => ({ x: (folded ? Math.abs(x) : x) * 100, y: y * 100 }));
    return { key, pieceId: piece.id, edge, points, length: polylineLength(points) };
  };
  return seams.map((seam) => ({ seam, a: drawn(seam.a), b: drawn(seam.b) }));
}
