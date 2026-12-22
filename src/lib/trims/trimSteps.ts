import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { SewingStep } from "@/types/pattern";
import type { TrimNotion } from "@/types/trimNotion";

/** One sewing step per added trim (D-64), in the order they were added: how to cut or make it, and how it goes on. */
export function trimSteps(notions: readonly TrimNotion[], text: Dictionary["sewing"]["trims"]): SewingStep[] {
  return notions.map((notion) => {
    if (notion.kind === "zipper") return { title: text.zipper.title, detail: fillTemplate(text.zipper.detail, { length: notion.lengthCm }) };
    const step = text[notion.kind];
    const sa = notion.allowanceCm > 0 ? fillTemplate(text.withSa, { sa: notion.allowanceCm }) : "";
    const values = { name: notion.name, width: notion.widthCm, length: notion.lengthCm, sa };
    return { title: fillTemplate(step.title, values), detail: fillTemplate(step.detail, values) };
  });
}
