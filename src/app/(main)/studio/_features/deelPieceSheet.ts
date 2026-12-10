import { buildDeelPattern } from "@/lib/deel/buildDeelPattern";
import { deelGarmentPieces } from "@/lib/deel/deelGarmentPieces";
import { deelPieceLayout, type DeelPieceLayout } from "@/lib/deel/sheet/deelPieceLayout";
import type { DeelInput } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";

/** The studio's deel has a collar, no band cuff and the drafted hem. */
const DESIGN = { hemFlare: null, cuffBand: false, collar: true };

/**
 * The deel's whole cutting pieces (back, outer and inner front, collar) for the studio's measurements, with allowances,
 * laid out 1:1 in the fabric's colour. The fit follows the form's fitted-waist option, so the pieces match the block beside them.
 */
export function deelPieceSheet(input: DeelInput, colour: string, text: Dictionary["deelSheet"]["layout"]): DeelPieceLayout {
  const { pattern, draft } = buildDeelPattern(input, input.options.fittedWaist ? "slim" : "regular");
  const pieces = deelGarmentPieces(draft, DESIGN, pattern.allowances);
  return deelPieceLayout(pieces, { main: colour, accent: null }, text);
}
