import { VIEWER } from "@/lib/constants";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { draftDeel } from "@/lib/deel/draftDeel";
import { SASH_WIDTHS_CM } from "@/lib/pattern/sashWidths";
import type { GarmentDesign, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { deelBodies } from "./deelBodies";
import { deelCollarPiece } from "./deelCollarPiece";
import { deelQuarter } from "./deelQuarter";
import { deelSash } from "./deelSash";
import { deelSleeves } from "./deelSleeves";

const seam = (a: [string, string], b: [string, string], isFold?: true): GarmentSeam => (isFold ? { a, b, isFold } : { a, b });

/**
 * The traditional women's deel (docs/drafting/deel.md) as a garment for the 3D engine: back, outer front lapping over inner
 * front, sleeves cut in one with them, a stand collar, fastened at З1 and under the right arm. Front and back are one cut piece
 * over the shoulder and the sleeves one with the body: they are divided only to be laid round trunk and arms, and joined again
 * by fold seams that leave no seam. How the pieces are put together is not in the source: DECISION(D-29–D-32), TODO(pattern-maker).
 */
export function deelDesign(spec: GarmentSpec, mannequin: Mannequin): GarmentDesign {
  const draft = draftDeel(deelInputOf(spec));
  const shoulderTip = Math.max(...mannequin.arms.map(({ joint }) => Math.abs(joint.x)));
  const q = deelQuarter(draft, shoulderTip);
  const [back, outer, inner] = deelBodies(q);
  const sleeves = deelSleeves(q, mannequin);
  const collar = deelCollarPiece(draft.collar, q.neckBack[0].y, { inner: q.neckFront, back: back.edges[0].points, outer: q.neckFront });
  const B = back.key, O = outer.key, I = inner.key;
  const seams: GarmentSeam[] = [
    // One cloth over the shoulders and on down the sleeves.
    seam([O, "shoulderLeft"], [B, "shoulderLeft"], true),
    seam([I, "shoulderRight"], [B, "shoulderRight"], true),
    seam([O, "armLeft"], ["deelSleeveOuter", "arm"], true),
    seam([B, "armLeft"], ["deelSleeveBackLeft", "arm"], true),
    seam([I, "armRight"], ["deelSleeveInner", "arm"], true),
    seam([B, "armRight"], ["deelSleeveBackRight", "arm"], true),
    seam(["deelSleeveOuter", "fold"], ["deelSleeveBackLeft", "fold"], true),
    seam(["deelSleeveInner", "fold"], ["deelSleeveBackRight", "fold"], true),
    // Sewn: sleeve underseams, underarm and sides. The right side holds three plies: back, inner front, outer front.
    seam(["deelSleeveOuter", "under"], ["deelSleeveBackLeft", "under"]),
    seam(["deelSleeveInner", "under"], ["deelSleeveBackRight", "under"]),
    seam([O, "underarmLeft"], [B, "underarmLeft"]),
    seam([I, "underarmRight"], [B, "underarmRight"]),
    seam([O, "sideLeft"], [B, "sideLeft"]),
    seam([I, "sideRight"], [B, "sideRight"]),
    seam([O, "sideRight"], [B, "sideRight"]),
    // No tack at З1 yet: sewn onto the inner front's middle, it fought the cloth-on-cloth contact and flung the cloth away.
    // The underarm button is where the opening meets the side seam (C2). DECISION(D-32).
    ...collar.seams,
  ];
  // A belted deel (P1) wears its sash round the waist line, over the outer front: a band, its ends wound in and tucked, with no ends
  // hanging (owner, 2026-12-22: the full-width ends looked like a second belt; D-71 amended).
  const sash = spec.style.hasSash ? deelSash(q.side, draft.waistY / 1000, mannequin, SASH_WIDTHS_CM[spec.style.sashWidth ?? "narrow"] / 100, spec.style.sashFit) : undefined;
  if (sash) seams.push({ a: ["sash", "start"], b: ["sash", "end"] });
  return { pieces: [back, outer, inner, ...sleeves, collar.piece, ...(sash ? [sash.piece] : [])], seams, ...(sash?.drawnIn && { drawnIn: sash.drawnIn }), underarmY: VIEWER.neckY - Math.max(...q.underarm.map(({ y }) => y)), coversHands: true };
}
