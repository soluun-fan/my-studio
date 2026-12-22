import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { partLookOf } from "@/lib/parts/partLookOf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { AddedPart, EdgePart, PartEdge, PatchPart } from "@/types/addedPart";
import { ornamentSewingSteps } from "./ornamentSewingSteps";

/** Parts sewn in among the garment's own steps: edge parts, and patches and appliqués while the pieces lie flat (not a tied bow). */
const isSewnFlat = (part: AddedPart): part is EdgePart | PatchPart => part.kind === "edge" || (part.kind === "patch" && part.look !== "bow" && part.look !== "ribbonTie");
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep } from "@/types/pattern";

/** Where in the garment's own steps each edge's part is sewn on: before the step that closes that seam, or in place of the hem it takes. */
export type PartAnchors = Partial<Record<PartEdge, SewingStep>>;

/**
 * The garment's steps with one for each generated part it was drafted with (D-59): patches first, while the pieces lie flat; a ruffle at the
 * neck or waist just before the seam it is caught in; one on a hem in place of turning the hem up, its tiers after it.
 */
export function partSewingSteps(steps: readonly SewingStep[], spec: GarmentSpec, text: Dictionary["sewing"]["parts"], anchors: PartAnchors): SewingStep[] {
  if (!spec.addedParts?.length) return [...steps];
  const { pieces } = draftPattern(spec), made = new Set<string>(pieces.map(({ id }) => id));
  const all = spec.addedParts.filter(({ id }) => made.has(id)), drafted = all.filter(isSewnFlat);
  const stepOf = (part: (typeof drafted)[number], isInSeam: boolean): SewingStep => {
    const title = fillTemplate(text.title, { part: part.name || text.names[partLookOf(part)] });
    if (part.kind === "patch") return { title, detail: part.look ? text.ornaments.applique : text.patch };
    const edge = part.on.startsWith("part-") ? text.edges.part : text.edges[part.on as PartEdge];
    // {sa} is filled in with the garment's own steps.
    const joined = (part.gather > 1 ? text.gathered : text.smooth).replaceAll("{edge}", edge);
    return { title, detail: [joined, ...(isInSeam ? [text.inSeam] : []), ...(drafted.some(({ on }) => on === part.id) ? [] : [text.finish])].join(" ") };
  };
  const chain = (on: string): SewingStep[] => drafted.filter((part) => part.on === on).flatMap((part) => [stepOf(part, on === "neckline" || on === "armhole" || on === "waist"), ...chain(part.id)]);
  const [prepare, ...rest] = steps;
  // Ornaments that go on the finished garment (D-71) come last; a garment with no steps of its own (the deel) has only theirs.
  const last = ornamentSewingSteps(all, pieces, text);
  if (!prepare) return last;
  const patches = drafted.filter(({ kind }) => kind === "patch").map((part) => stepOf(part, false));
  // An edge with no step of its own here (a cuff's): its part goes on before the garment's last step.
  const unanchored = drafted.filter((part) => part.kind === "edge" && !part.on.startsWith("part-") && !anchors[part.on as PartEdge]).flatMap(({ on }) => chain(on));
  return [prepare, ...patches, ...rest.flatMap((step, k) => {
    const at = (Object.keys(anchors) as PartEdge[]).filter((edge) => anchors[edge] === step);
    const added = at.flatMap((edge) => chain(edge));
    const own = !added.length ? [step] : at.some((edge) => edge === "hem" || edge === "sleeveHem") ? added : [...added, step];
    return k === rest.length - 1 ? [...unanchored, ...own] : own;
  }), ...last];
}
