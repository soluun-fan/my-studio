import { DEEL_SVG_IDS } from "./deelSvgIds";
import { downloadDeelSvg } from "./downloadDeelSvg";

/** Downloads the deel's drafts as drawn: the body block and the collar. */
export function saveDeelSvgs() {
  downloadDeelSvg(DEEL_SVG_IDS.block, "uran-deel-body.svg");
  downloadDeelSvg(DEEL_SVG_IDS.collar, "uran-deel-collar.svg");
}
