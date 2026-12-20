import type { BodiceBlock, GarmentSpec, Neckline, PieceDraft } from "@/types/pattern";
import { armholeLength } from "./armholeLength";
import { draftBodice } from "./draftBodice";
import { draftRaglanSleeve } from "./draftRaglanSleeve";
import { draftSleeve } from "./draftSleeve";
import { edgeLength } from "./edgeLength";
import { flattenOutline } from "./flattenOutline";
import { necklineSeamLength } from "./necklineSeamLength";
import { polylineLength } from "./polylineLength";
import { raglanBodice } from "./raglanBodice";
import { sleeveStyleOf } from "./sleeveStyleOf";

type TopPieces = { front: PieceDraft; back: PieceDraft; sleeve: PieceDraft; necklineLength: number; armholeLength: number; sleeveCapLength: number };

/**
 * A tee's half bodices and its sleeve, with the lengths the fit checks and the neckband need (cm). Set in: the sleeve's cap goes
 * into the armholes. Raglan (E1): the bodices are recut, and the sleeve takes their shoulders and part of their neckline, so the
 * neckline runs on over the sleeves' tops; "armhole" and "cap" then mean the raglan seams on each side.
 */
export function teeTopPieces(block: BodiceBlock, spec: GarmentSpec, neckline: Neckline): TopPieces {
  const setInFront = draftBodice(block, "front", neckline, false, spec.style), setInBack = draftBodice(block, "back", neckline, false, spec.style);
  if (sleeveStyleOf(spec) !== "raglan") {
    const sleeve = draftSleeve(block, spec);
    return {
      front: setInFront, back: setInBack, sleeve,
      // Half pieces cut on the fold: the full neckline is twice front + back.
      necklineLength: 2 * (necklineSeamLength(setInFront) + necklineSeamLength(setInBack)),
      armholeLength: armholeLength(block, "front") + armholeLength(block, "back"),
      sleeveCapLength: polylineLength(flattenOutline(sleeve.start, sleeve.outline.slice(0, 2)).points),
    };
  }
  const front = raglanBodice(setInFront, "front"), back = raglanBodice(setInBack, "back");
  const seams = {
    front: { neck: front.neckGiven, raglan: edgeLength(front.piece, "raglan") },
    back: { neck: back.neckGiven, raglan: edgeLength(back.piece, "raglan") },
  };
  const sleeve = draftRaglanSleeve(block, spec, seams);
  // The sleeve's raglan edges: up its back to the neck edge (segments 0–1), and down its front from it (3–4).
  const sleeveBack = polylineLength(flattenOutline(sleeve.start, sleeve.outline.slice(0, 2)).points);
  const sleeveFront = polylineLength(flattenOutline(sleeve.outline[2].to, sleeve.outline.slice(3, 5)).points);
  return {
    front: front.piece, back: back.piece, sleeve,
    // Each sleeve's top carries on the neckline between the bodices.
    necklineLength: 2 * (necklineSeamLength(front.piece) + necklineSeamLength(back.piece) + seams.front.neck + seams.back.neck),
    armholeLength: seams.front.raglan + seams.back.raglan,
    sleeveCapLength: sleeveBack + sleeveFront,
  };
}
