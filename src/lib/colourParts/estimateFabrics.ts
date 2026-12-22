import { estimateYardage } from "@/lib/pattern/estimateYardage";
import type { DraftedPattern, PatternPiece, YardageEstimate } from "@/types/pattern";
import type { ContrastCloth, PieceDye, PrintPlan } from "@/types/prints";

const KNOT_STRIPS: readonly string[] = ["deelButtonStrip", "deelLoopStrip"];
const keyOf = ({ hex, print, printHex }: PieceDye) => `${hex ?? ""}|${print ?? ""}|${printHex ?? ""}`;

/**
 * The fabric to buy when some pieces are cut in another colour (D-80 Parts & colours): the garment's cloth for the pieces that keep
 * its colour, and each other colour's cloth for its own pieces, laid the same way (`estimateYardage`). A deel's knot strips are cut
 * from its edging's cloth unless given their own (`deelKnotHex`). A colour on rib bands alone needs no cloth (they are listed as rib).
 */
export function estimateFabrics(pattern: DraftedPattern, dyes: PrintPlan["pieces"]): YardageEstimate {
  const dyeOf = (piece: PatternPiece): PieceDye | undefined => {
    const own = dyes?.[piece.id];
    if (own && (own.hex || own.print || own.printHex)) return own;
    return KNOT_STRIPS.includes(piece.id) ? (dyes?.deelOpeningEdging ?? dyes?.deelCollarEdging) : undefined;
  };
  const groups = new Map<string, { dye: PieceDye; pieces: PatternPiece[] }>();
  const own: PatternPiece[] = [];
  for (const piece of pattern.pieces) {
    const dye = dyeOf(piece);
    if (!dye) {
      own.push(piece);
      continue;
    }
    const group = groups.get(keyOf(dye)) ?? { dye, pieces: [] };
    group.pieces.push(piece);
    groups.set(keyOf(dye), group);
  }
  if (groups.size === 0) return estimateYardage(pattern);
  const contrast: ContrastCloth[] = [...groups.values()].flatMap(({ dye, pieces }) => {
    const { lengthCm, meters } = estimateYardage({ ...pattern, pieces });
    return lengthCm > 0 ? [{ dye, pieces: pieces.map(({ id, name, look }) => ({ id, ...(name && { name }), ...(look && { look }) })), lengthCm, meters }] : [];
  });
  const main = estimateYardage({ ...pattern, pieces: own });
  return contrast.length ? { ...main, contrast } : main;
}
