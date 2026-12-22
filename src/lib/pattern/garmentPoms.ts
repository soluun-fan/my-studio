import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern, GarmentKind, PatternPiece, Point } from "@/types/pattern";
import type { PomKey, PomRow } from "@/types/pom";
import { edgeLength } from "./edgeLength";
import { flattenOutline } from "./flattenOutline";
import { segmentLength } from "./segmentLength";
import { widthAtLevel } from "./widthAtLevel";

const BODY: ClothPieceId[] = ["front", "back", "skirtFront", "skirtBack", "pantsFront", "pantsBack"];

/** Length (cm) of a piece's segments that pass a test, walked from its start. */
const lengthWhere = (piece: PatternPiece, test: (index: number) => boolean) =>
  piece.outline.reduce((sum, segment, index, all) => sum + (test(index) ? segmentLength(index ? all[index - 1].to : piece.start, segment) : 0), 0);
/** Where the last segment tagged `edge` ends (the underarm at an armhole's end, the crotch at an inseam's). */
const endOf = (piece: PatternPiece, edge: string): Point | undefined => piece.outline.filter((segment) => segment.edge === edge).at(-1)?.to;
const seamPolygon = (piece: PatternPiece) => flattenOutline(piece.start, piece.outline).points;

/**
 * The garment's points of measure (plan B11), read off its pattern as drafted and edited, on the seam lines: finished
 * measurements a tech pack lists. Halves cut on the fold count twice round the body; trouser legs give one leg's girths.
 * Thigh is the leg just below the crotch point. Rows a garment has no edges for (a sleeveless dress's sleeve, an off-the-shoulder neck) are left out.
 */
export function garmentPoms(pattern: DraftedPattern, kind: GarmentKind): PomRow[] {
  const piece = (id: ClothPieceId) => pattern.pieces.find((one) => one.id === id);
  const both = (front: ClothPieceId, back: ClothPieceId, read: (piece: PatternPiece) => number) => {
    const [f, b] = [piece(front), piece(back)];
    return f && b ? read(f) + read(b) : 0;
  };
  const rows: PomRow[] = [];
  const add = (key: PomKey, cm: number, isRound = false) => { if (cm > 0) rows.push({ key, cm, isRound }); };
  const fold = (p: PatternPiece) => lengthWhere(p, (i) => Boolean(p.outline[i].onFold));
  const hem = (p: PatternPiece) => lengthWhere(p, (i) => Boolean(p.outline[i].isHem) || p.outline[i].edge === "hem");
  const hemRound = pattern.pieces.filter((p) => BODY.includes(p.id)).reduce((sum, p) => sum + hem(p) * (p.cut === "single" ? 1 : 2), 0);

  if (kind === "tee" || kind === "dress" || kind === "jacket") {
    add("neck", 2 * both("front", "back", (p) => edgeLength(p, "neck")), true);
    add("chest", 2 * both("front", "back", (p) => endOf(p, "armhole")?.x ?? 0), true);
    add("waist", 2 * both("front", "back", (p) => edgeLength(p, "waist")), true);
    add("hem", hemRound, true);
    add("armhole", both("front", "back", (p) => edgeLength(p, "armhole")), true);
    add("shoulder", piece("front") ? edgeLength(piece("front")!, "shoulder") : 0);
    add("centreFrontLength", [piece("front"), piece("skirtFront")].reduce((sum, p) => sum + (p ? fold(p) : 0), 0));
    add("centreBackLength", [piece("back"), piece("skirtBack")].reduce((sum, p) => sum + (p ? fold(p) : 0), 0));
    const sleeve = piece("sleeve");
    if (sleeve) {
      const ys = seamPolygon(sleeve).map((p) => p.y);
      add("sleeveLength", Math.max(...ys) - Math.min(...ys));
      add("bicep", widthAtLevel(seamPolygon(sleeve), sleeve.start.y), true);
      add("capHeight", sleeve.start.y - Math.min(...ys));
      add("sleeveOpening", hem(sleeve), true);
    }
  }
  if (kind === "skirt") {
    add("waist", 2 * both("skirtFront", "skirtBack", (p) => edgeLength(p, "top")), true);
    add("hip", 2 * both("skirtFront", "skirtBack", (p) => widthAtLevel(seamPolygon(p), p.notches[0]?.at.y ?? 0)), true);
    add("hem", hemRound, true);
    add("centreFrontLength", piece("skirtFront") ? fold(piece("skirtFront")!) : 0);
  }
  if (kind === "pants") {
    add("waist", 2 * both("pantsFront", "pantsBack", (p) => edgeLength(p, "top")), true);
    add("thigh", both("pantsFront", "pantsBack", (p) => widthAtLevel(seamPolygon(p), (endOf(p, "inseam")?.y ?? 0) + 0.01)), true);
    add("legOpening", both("pantsFront", "pantsBack", hem), true);
    add("outseam", piece("pantsFront") ? edgeLength(piece("pantsFront")!, "side") : 0);
    add("inseam", piece("pantsFront") ? edgeLength(piece("pantsFront")!, "inseam") : 0);
    add("frontRise", piece("pantsFront") ? edgeLength(piece("pantsFront")!, "crotch") : 0);
    add("backRise", piece("pantsBack") ? edgeLength(piece("pantsBack")!, "crotch") : 0);
  }
  return rows;
}
