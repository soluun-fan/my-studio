import { LayoutGrid, ListOrdered } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StudioGuide } from "../_features/useStudioStep";

/** Switches between the four guided steps and the full CLO-style workspace (pro mode). Below xl only its icon (its name stays the label and tooltip), so the top bar fits a 1128 px window. */
export default function GuideToggle({ guide }: { guide: StudioGuide }) {
  const t = useDictionary().steps;
  const Icon = guide.isGuided ? LayoutGrid : ListOrdered;
  return (
    <button type="button" onClick={guide.toggleGuided} aria-label={guide.isGuided ? t.pro : t.simple} title={guide.isGuided ? t.proHint : t.simpleHint}
      className="flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-line px-2.5 text-[12px] font-medium text-ink-2 transition hover:border-line-strong hover:bg-surface-2 hover:text-ink">
      <Icon className="size-3.5" aria-hidden />
      <span className="max-xl:sr-only">{guide.isGuided ? t.pro : t.simple}</span>
    </button>
  );
}
