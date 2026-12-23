import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { isCuffed } from "@/lib/pattern/isCuffed";
import { sleeveStyleOf } from "@/lib/pattern/sleeveStyleOf";
import { deelSewingSteps } from "./deelSewingSteps";
import { dressSewingSteps } from "./dressSewingSteps";
import { jacketSewingSteps } from "./jacketSewingSteps";
import { skirtSewingSteps } from "./skirtSewingSteps";
import { partSewingSteps, type PartAnchors } from "./partSewingSteps";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep, YardageEstimate } from "@/types/pattern";

/** Step-by-step instructions for the current garment and style, in the chosen language, folding the fabric as `layout` says. */
export function buildSewingSteps(spec: GarmentSpec, text: Dictionary["sewing"], layout: YardageEstimate["layout"]): SewingStep[] {
  const { measurements, style } = spec;
  const sa = `${style.seamAllowance} ${text.units.cm}`;
  const withSa = (step: SewingStep): SewingStep => ({ title: step.title, detail: fillTemplate(step.detail, { sa, fold: text.folds[layout].step }) });
  const kind = garmentKind(spec);
  const withParts = (own: readonly SewingStep[], anchors: PartAnchors) => partSewingSteps(own, spec, text.parts, anchors).map(withSa);
  if (kind === "dress") {
    const { topBand, neckband, waist, hem, armholes } = text.dressSteps;
    const { sleeveHemShort, sleeveHemLong } = text.steps;
    const own = dressSewingSteps(spec, text);
    return withParts(own, { neckline: style.neckline === "offShoulder" ? topBand : neckband, armhole: armholes, waist, hem: own.at(-1) ?? hem, sleeveHem: style.dressSleeve && style.dressSleeve !== "short" ? sleeveHemLong : sleeveHemShort });
  }
  // The deel's order is DT11 p.112's (D-94); its ornaments (D-73) come after it and its бүс (D-91) last of its own.
  if (kind === "deel") return withParts(deelSewingSteps(spec, text), {});
  if (kind === "vest") return text.vestSteps.map(withSa);
  if (kind === "jacket") return (style.jacketCut === "blazer" ? text.blazerSteps : jacketSewingSteps(style, text)).map(withSa);
  // The waistband's own step is the third or fourth; the hem's the last.
  if (kind !== "tee") {
    const own = kind === "skirt" ? skirtSewingSteps(style, text) : text.kindSteps[kind];
    return withParts(own, { waist: text.kindSteps[kind][kind === "skirt" ? 3 : 4], hem: own.at(-1) });
  }

  const steps = text.steps, sleeve = sleeveStyleOf(spec);
  // A raglan has no shoulder seam: its sleeves go on first, and the neckline is finished over their tops.
  const joins = sleeve === "raglan" ? [steps.sleevesRaglan] : [steps.shoulders];
  const neck = style.collar === "hood" ? [steps.hood] : style.collar
    ? [style.closure === "zip" ? steps.zip : steps.placket, { polo: steps.poloCollar, mandarin: steps.mandarinCollar, shirt: steps.shirtCollar, henley: steps.henleyBand }[style.collar]]
    : [style.backZip ? steps.backZip : style.neckline === "vneck" ? steps.vneck : steps.crew];
  const setIn = { setIn: steps.sleeves, bell: steps.sleeves, puff: steps.sleevesPuff, dropShoulder: steps.sleevesDropped, bishop: steps.sleeves, raglan: null }[sleeve];
  const sleeveHem = measurements.sleeve >= 40 ? steps.sleeveHemLong : steps.sleeveHemShort;
  const bodyHem = (style.hem && style.hem !== "straight") || style.hasSideSlits ? steps.bodyHemCurved : steps.bodyHem;
  const own = [
    style.collar === "hood" ? steps.prepareHood : style.collar ? (style.closure === "zip" ? steps.prepareZip : steps.preparePolo) : steps.prepare,
    ...(style.hasPocket ? [steps.pocket] : []),
    ...joins,
    ...neck,
    ...(setIn ? [setIn] : []),
    style.hasSideSlits ? steps.sidesSlit : steps.sides,
    sleeve === "bishop" ? steps.cuffsBishop : isCuffed(spec) ? steps.cuffs : sleeveHem,
    bodyHem,
  ];
  // A cuffed sleeve has no hem step to replace: its part goes on the finished cuff.
  const cuffed = isCuffed(spec) || sleeve === "bishop";
  return withParts(own, { neckline: neck[0], ...(!cuffed && { sleeveHem }), hem: bodyHem });
}
