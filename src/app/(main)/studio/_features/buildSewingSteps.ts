import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep } from "@/types/pattern";

/** Step-by-step instructions for the current garment and style, in the chosen language. */
export function buildSewingSteps(spec: GarmentSpec, text: Dictionary["sewing"]): SewingStep[] {
  const { measurements, style } = spec;
  const sa = `${style.seamAllowance} cm`;
  const withSa = (step: SewingStep): SewingStep => ({ title: step.title, detail: fillTemplate(step.detail, { sa }) });
  const kind = garmentKind(spec);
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
