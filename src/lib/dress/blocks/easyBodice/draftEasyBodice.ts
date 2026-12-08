import { blockPiecesFromParts } from "@/lib/dress/blocks/shared/blockPiecesFromParts";
import { bodiceFrame } from "@/lib/dress/blocks/shared/bodiceFrame";
import { midpoint } from "@/lib/dress/geometry/midpoint";
import { sizeGroup } from "@/lib/dress/measurements/sizeGroup";
import type { BodiceBlockInput, BodiceParts, DraftedBlock } from "@/types/dress";
import { easyBodiceBack } from "./easyBodiceBack";
import { easyBodiceFront } from "./easyBodiceFront";
import { easyBodiceGuides } from "./easyBodiceGuides";

/**
 * ALD p.18 easy fitting bodice block (docs/drafting/bodice-block.md §2), nett, in mm, for semi-fitted and
 * relaxed fits. Pure and deterministic. Drawn in place on one rectangle down to the hip line, unshaped.
 */
export function draftEasyBodice(m: BodiceBlockInput): DraftedBlock {
  const group = sizeGroup(m.bust);
  const frame = bodiceFrame(m, { scyeDepthCm: 2.5, halfWidthCm: 7 }); // ALD p.18 steps 1→2, 2→3
  const backPoints = easyBodiceBack(m, frame);
  const front = easyBodiceFront(m, { ...frame, ...backPoints });
  const base = { ...frame, ...backPoints, ...front.points };
  const p = { ...base, ...easyBodiceGuides(group, base) };

  // Outline (ALD p.18): 1 → 9 → 11 → armhole 14, 24, 19 → 23 → 17 → bust dart → 15 → 16.
  const parts: BodiceParts = {
    nape: p["1"],
    backNeckPoint: p["9"],
    backShoulderDart: null,
    backShoulderPoint: p["11"],
    backArmholeVia: [p["14"], p.guide12],
    backSideScye: p["24"],
    frontSideScye: p["24"],
    frontArmholeVia: [p.guide18, p["19"]],
    frontShoulderPoint: p["23"],
    bustDart: front.dart,
    cfNeck: p["16"],
    cbWaist: p["5"],
    cfWaist: p["6"],
    cbHip: p["7"],
    cfHip: p["8"],
    // The easy block has no waist dart lines; grainlines run through the back width and the bust point.
    backDartX: midpoint(p["2"], p["12"]).x,
    frontDartX: p["20"].x,
    sizeGroup: group,
  };

  return {
    blockId: "bodice.easy",
    points: p,
    pieces: blockPiecesFromParts(parts),
    parts,
    constructionLines: [
      { from: p["0"], to: p["7"] }, // CB
      { from: p["4"], to: p["8"] }, // CF
      { from: p["2"], to: p["3"] }, // scye line
      { from: p["5"], to: p["6"] }, // waist line
      { from: p["7"], to: p["8"] }, // hip line
      { from: p["10"], to: p["13"] }, // back shoulder guide
      { from: p["21"], to: p["22"] }, // front shoulder guide
      { from: p["12"], to: p["13"] },
      { from: p["18"], to: p["19"] },
      { from: p["24"], to: p["26"] }, // side seam
    ],
  };
}
