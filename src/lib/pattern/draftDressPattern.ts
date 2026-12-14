import { FIT_EASE } from "@/lib/constants";
import type { DraftedPattern, Fit, GarmentSpec } from "@/types/pattern";
import { armholeLength } from "./armholeLength";
import { calcBodiceBlock } from "./calcBodiceBlock";
import { draftBodice } from "./draftBodice";
import { draftNeckband } from "./draftNeckband";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";
import { necklineSeamLength } from "./necklineSeamLength";
import { seamMismatch } from "./seamMismatch";

/** Extra width at the hem (cm, per quarter) over the hip: slim is a straight shift, the others swing out as an A-line. */
const HEM_FLARE_CM: Record<Fit, number> = { slim: 1, regular: 8, oversized: 16 };

/** A sleeveless knit dress: the tee bodice carried down to the hem and widened, with the same rib neckband. */
export function draftDressPattern(spec: GarmentSpec): DraftedPattern {
  const tee = calcBodiceBlock(spec);
  const hipQuarter = (spec.measurements.hip + FIT_EASE[spec.style.fit] / 2) / 4;
  const block = { ...tee, hemHalf: Math.max(hipQuarter + HEM_FLARE_CM[spec.style.fit], tee.chestHalf) };
  const isVNeck = spec.style.neckline === "vneck";
  const allowance = spec.style.seamAllowance;
  const front = draftBodice(block, "front", isVNeck);
  const back = draftBodice(block, "back", isVNeck);
  const necklineLength = 2 * (necklineSeamLength(front) + necklineSeamLength(back));
  const neckband = draftNeckband(necklineLength);
  const pieces = [front, back, neckband].map((draft) => finishPiece(draft, allowance));
  const size = layoutPieces(pieces);

  return {
    pieces,
    ...size,
    armholeLength: armholeLength(block, "front") + armholeLength(block, "back"),
    sleeveCapLength: 0,
    necklineLength,
    neckbandLength: neckband.dimensions.find((dimension) => dimension.kind === "bandLength")?.value ?? 0,
    seamMismatch: seamMismatch(front, back),
  };
}
