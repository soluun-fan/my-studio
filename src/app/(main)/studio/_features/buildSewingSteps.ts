import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { dressSewingSteps } from "./dressSewingSteps";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep, YardageEstimate } from "@/types/pattern";

/** Step-by-step instructions for the current garment and style, in the chosen language, folding the fabric as `layout` says. */
export function buildSewingSteps(spec: GarmentSpec, text: Dictionary["sewing"], layout: YardageEstimate["layout"]): SewingStep[] {
  const { measurements, style } = spec;
  const sa = `${style.seamAllowance} cm`;
  const withSa = (step: SewingStep): SewingStep => ({ title: step.title, detail: fillTemplate(step.detail, { sa, fold: text.folds[layout].step }) });
  const kind = garmentKind(spec);
  // The deel source has no sewing order yet (docs/drafting/deel.md §3): no steps rather than made-up ones.
  if (kind === "deel") return [];
  if (kind === "dress") return dressSewingSteps(style, text.dressSteps).map(withSa);
  if (kind !== "tee") return text.kindSteps[kind].map(withSa);

  const steps = text.steps;
  return [
    steps.prepare,
    steps.shoulders,
    style.neckline === "vneck" ? steps.vneck : steps.crew,
    steps.sleeves,
    steps.sides,
    measurements.sleeve >= 40 ? steps.sleeveHemLong : steps.sleeveHemShort,
    steps.bodyHem,
  ].map(withSa);
}
