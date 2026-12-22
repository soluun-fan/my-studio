import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep } from "@/types/pattern";
import { deelTrimsOf } from "./deelTrimsOf";

const withNotes = (step: SewingStep, notes: (string | false)[]): SewingStep => ({ title: step.title, detail: [step.detail, ...notes.filter((note) => note)].join(" ") });

/**
 * The deel's sewing order (D-94, docs/drafting/deel-sewing.md), DT11 p.112's five steps on Uran's cut-in-one deel: the collar and
 * sleeve ends are edged flat, the underarm and sides closed in one seam, the энгэр and hem edged and faced (after the sides, as the
 * hem strip crosses them: ours), the collar sewn on (DT9 p.31), the edges tacked (хавах), the knot buttons sewn (DT9 p.28) and the бүс
 * made (D-91). Each step follows the deel's trims: contrast edging, a line, wide band or double line (D-77), the цомбон or a turned-back
 * contrast cuff, and knot buttons or none.
 */
export function deelSewingSteps(spec: GarmentSpec, text: Pick<Dictionary["sewing"], "deelSteps" | "deelSash">): SewingStep[] {
  const { deelSteps: steps } = text, { notes } = steps;
  const trims = deelTrimsOf(spec), width = spec.style.deelTrimWidth;
  const isDouble = width === "double", hasKnots = trims.knots === "knots";
  const sleeveEnds =
    trims.cuff === "pointed" ? steps.cuffs
    : trims.cuff === "contrast" || width === "band" ? withNotes(steps.sleevesTurned, [isDouble && notes.double])
    : withNotes(steps.sleeves, [isDouble && notes.double]);
  return [
    withNotes(steps.prepare, [trims.edging === "contrast" && notes.contrastEdging, trims.cuff === "contrast" && notes.contrastCuff, isDouble && notes.doubleCut]),
    withNotes(steps.collar, [isDouble && notes.double]),
    sleeveEnds,
    steps.sides,
    withNotes(steps.edges, [width === "band" && notes.band, isDouble && notes.double]),
    withNotes(steps.collarOn, [hasKnots && notes.collarKnot]),
    steps.tack,
    ...(hasKnots ? [steps.knots] : []),
    ...(spec.style.hasSash ? [text.deelSash] : []),
  ];
}
