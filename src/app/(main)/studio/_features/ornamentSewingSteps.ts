import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { partLookOf } from "@/lib/parts/partLookOf";
import type { PatternPiece } from "@/types/pattern";
import type { AddedPart } from "@/types/addedPart";
import type { Dictionary } from "@/types/i18n";
import type { SewingStep } from "@/types/pattern";

/**
 * The steps for a garment's ornaments that go on once it is sewn (D-71), in the order they are made: knot buttons with their loops
 * (caught in the opening's edge before it is bound), then each binding, then bows and ribbon ties tacked on last. `pieces`: the
 * drafted pattern's, to read how each is cut; parts the pattern left out get no step.
 */
export function ornamentSewingSteps(parts: readonly AddedPart[], pieces: readonly PatternPiece[], text: Dictionary["sewing"]["parts"]): SewingStep[] {
  const titleOf = (part: AddedPart) => fillTemplate(text.title, { part: part.name || text.names[partLookOf(part)] });
  const stepOf = (part: AddedPart): SewingStep[] => {
    const cut = pieces.find(({ id }) => id === part.id)?.part;
    if (cut?.kind === "knots") return [{ title: titleOf(part), detail: fillTemplate(text.ornaments.knots, { count: cut.count, knot: cut.knotLength, loop: cut.loopLength, spacing: cut.spacing }) }];
    if (cut?.kind === "binding") return [{ title: titleOf(part), detail: fillTemplate(text.ornaments.binding, { edge: text.edges[cut.on], width: cut.width }) }];
    if (cut?.kind === "patch" && part.kind === "patch" && (part.look === "bow" || part.look === "ribbonTie")) return [{ title: titleOf(part), detail: text.ornaments[part.look] }];
    return [];
  };
  const order = (part: AddedPart) => (part.kind === "knots" ? 0 : part.kind === "binding" ? 1 : 2);
  return parts.toSorted((a, b) => order(a) - order(b)).flatMap(stepOf);
}
