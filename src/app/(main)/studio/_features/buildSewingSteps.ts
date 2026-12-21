import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { isCuffed } from "@/lib/pattern/isCuffed";
import { sleeveStyleOf } from "@/lib/pattern/sleeveStyleOf";
import { dressSewingSteps } from "./dressSewingSteps";
import { jacketSewingSteps } from "./jacketSewingSteps";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep, YardageEstimate } from "@/types/pattern";

/** Step-by-step instructions for the current garment and style, in the chosen language, folding the fabric as `layout` says. */
export function buildSewingSteps(spec: GarmentSpec, text: Dictionary["sewing"], layout: YardageEstimate["layout"]): SewingStep[] {
  const { measurements, style } = spec;
  const sa = `${style.seamAllowance} cm`;
  const withSa = (step: SewingStep): SewingStep => ({ title: step.title, detail: fillTemplate(step.detail, { sa, fold: text.folds[layout].step }) });
  const kind = garmentKind(spec);
  if (kind === "dress") return dressSewingSteps(style, text.dressSteps, text.steps).map(withSa);
  // The deel's source has no sewing order (docs/drafting/deel.md §3): no steps rather than made-up ones.
  if (kind === "deel") return [];
  if (kind === "jacket") return jacketSewingSteps(style, text).map(withSa);
  if (kind !== "tee") return text.kindSteps[kind].map(withSa);

  const steps = text.steps, sleeve = sleeveStyleOf(spec);
  // A raglan has no shoulder seam: its sleeves go on first, and the neckline is finished over their tops.
  const joins = sleeve === "raglan" ? [steps.sleevesRaglan] : [steps.shoulders];
  const neck = style.collar === "hood" ? [steps.hood] : style.collar
    ? [style.closure === "zip" ? steps.zip : steps.placket, { polo: steps.poloCollar, mandarin: steps.mandarinCollar, shirt: steps.shirtCollar, henley: steps.henleyBand }[style.collar]]
    : [style.backZip ? steps.backZip : style.neckline === "vneck" ? steps.vneck : steps.crew];
  const setIn = { setIn: steps.sleeves, bell: steps.sleeves, puff: steps.sleevesPuff, dropShoulder: steps.sleevesDropped, bishop: steps.sleeves, raglan: null }[sleeve];
  return [
    style.collar === "hood" ? steps.prepareHood : style.collar ? (style.closure === "zip" ? steps.prepareZip : steps.preparePolo) : steps.prepare,
    ...(style.hasPocket ? [steps.pocket] : []),
    ...joins,
    ...neck,
    ...(setIn ? [setIn] : []),
    style.hasSideSlits ? steps.sidesSlit : steps.sides,
    sleeve === "bishop" ? steps.cuffsBishop : isCuffed(spec) ? steps.cuffs : measurements.sleeve >= 40 ? steps.sleeveHemLong : steps.sleeveHemShort,
    (style.hem && style.hem !== "straight") || style.hasSideSlits ? steps.bodyHemCurved : steps.bodyHem,
  ].map(withSa);
}
