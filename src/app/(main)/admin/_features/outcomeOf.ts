import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { StoppedPerson } from "@/types/analytics";
import type { Dictionary } from "@/types/i18n";

/** How a generation ended for somebody who left: it failed (and why), they left it, or there was none. */
export function outcomeOf(person: StoppedPerson, text: Dictionary["analytics"]["people"]): string {
  if (person.stage === "failed") {
    const reasons: Record<string, string> = text.reasons;
    return fillTemplate(text.failedIt, { reason: reasons[person.failure ?? "failed"] ?? text.reasons.failed });
  }
  return person.hasStarted ? text.leftIt : text.none;
}
