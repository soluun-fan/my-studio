import { blockPiecesFromParts } from "@/lib/dress/blocks/shared/blockPiecesFromParts";
import { bodiceFrame } from "@/lib/dress/blocks/shared/bodiceFrame";
import { sizeGroup } from "@/lib/dress/measurements/sizeGroup";
import type { BodiceBlockInput, BodiceParts, DraftedBlock } from "@/types/dress";
import { closeBodiceBack } from "./closeBodiceBack";
import { closeBodiceFront } from "./closeBodiceFront";
import { closeBodiceGuides } from "./closeBodiceGuides";

/**
 * ALD p.16 close fitting bodice block (docs/drafting/bodice-block.md §1), nett, in mm.
 * Pure and deterministic. Back and front are drawn in place on one rectangle, down to the hip line, unshaped.
 */
export function draftCloseBodice(m: BodiceBlockInput): DraftedBlock {
  const group = sizeGroup(m.bust);
  const frame = bodiceFrame(m, { scyeDepthCm: 0.5, halfWidthCm: 5 }); // ALD p.16 steps 1→2, 2→3
  const back = closeBodiceBack(m, frame);
  const front = closeBodiceFront(m, { ...frame, ...back.points });
  const base = { ...frame, ...back.points, ...front.points };
  const p = { ...base, ...closeBodiceGuides(group, base) };

  // Outline (ALD p.16): 1 → 9 → shoulder dart → 11 → armhole 16, 32, 31 → 30 → 27 → bust dart → 20 → 21.
  const parts: BodiceParts = {
    nape: p["1"],
    backNeckPoint: p["9"],
    backShoulderDart: back.dart,
    backShoulderPoint: p["11"],
    backArmholeVia: [p["16"], p.guide14],
    backSideScye: p["32"],
    frontSideScye: p["32"],
    frontArmholeVia: [p.guide22, p["31"]],
    frontShoulderPoint: p["30"],
    bustDart: front.dart,
    cfNeck: p["21"],
    cbWaist: p["5"],
    cfWaist: p["6"],
    cbHip: p["7"],
    cfHip: p["8"],
    backDartX: p["17"].x,
    frontDartX: p["23"].x,
    sizeGroup: group,
  };

  return {
    blockId: "bodice.close",
    points: p,
    pieces: blockPiecesFromParts(parts),
    parts,
    constructionLines: [
      { from: p["0"], to: p["7"] }, // CB
      { from: p["4"], to: p["8"] }, // CF
      { from: p["2"], to: p["3"] }, // scye line
      { from: p["5"], to: p["6"] }, // waist line
      { from: p["7"], to: p["8"] }, // hip line
      { from: p["10"], to: p["15"] }, // back shoulder guide
      { from: p["28"], to: p["29"] }, // front shoulder guide
      { from: p["14"], to: p["15"] },
      { from: p["22"], to: p["31"] },
      { from: p["17"], to: p["19"] }, // back dart line
      { from: p["23"], to: p["25"] }, // front dart line
      { from: p["32"], to: p["34"] }, // side seam
      { from: p["12"], to: p["13"] },
    ],
  };
}
