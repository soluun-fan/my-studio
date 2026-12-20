import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { isCuffed } from "@/lib/pattern/isCuffed";
import { sleeveStyleOf } from "@/lib/pattern/sleeveStyleOf";
import { dressSewingSteps } from "./dressSewingSteps";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep, YardageEstimate } from "@/types/pattern";

/** Step-by-step instructions for the current garment and style, in the chosen language, folding the fabric as `layout` says. */
export function buildSewingSteps(spec: GarmentSpec, text: Dictionary["sewing"], layout: YardageEstimate["layout"]): SewingStep[] {
  const { measurements, style } = spec;
  const sa = `${style.seamAllowance} cm`;
  const withSa = (step: SewingStep): SewingStep => ({ title: step.title, detail: fillTemplate(step.detail, { sa, fold: text.folds[layout].step }) });
  const kind = garmentKind(spec);
  if (kind === "dress") return dressSewingSteps(style, text.dressSteps).map(withSa);
  if (kind !== "tee") return text.kindSteps[kind].map(withSa);

  const steps = text.steps;
  return [
    style.collar ? (style.closure === "zip" ? steps.prepareZip : steps.preparePolo) : steps.prepare,
    ...(style.hasPocket ? [steps.pocket] : []),
    steps.shoulders,
    ...(style.collar ? [style.closure === "zip" ? steps.zip : steps.placket, { polo: steps.poloCollar, mandarin: steps.mandarinCollar, shirt: steps.shirtCollar, henley: steps.henleyBand }[style.collar]] : [style.neckline === "vneck" ? steps.vneck : steps.crew]),
    { setIn: steps.sleeves, bell: steps.sleeves, puff: steps.sleevesPuff, dropShoulder: steps.sleevesDropped, bishop: steps.sleeves }[sleeveStyleOf(spec)],
    style.hasSideSlits ? steps.sidesSlit : steps.sides,
    sleeveStyleOf(spec) === "bishop" ? steps.cuffsBishop : isCuffed(spec) ? steps.cuffs : measurements.sleeve >= 40 ? steps.sleeveHemLong : steps.sleeveHemShort,
    (style.hem && style.hem !== "straight") || style.hasSideSlits ? steps.bodyHemCurved : steps.bodyHem,
  ].map(withSa);
}
