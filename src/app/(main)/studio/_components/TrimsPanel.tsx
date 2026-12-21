import { Check, CircleDot, Ellipsis, Ribbon } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentSpec } from "@/types/pattern";
import type { TrimSelection } from "@/types/studioTrims";
import type { ViewMode } from "@/types/garment3d";
import { useTrimActions } from "../_features/useTrimActions";
import BeltChoices from "./BeltChoices";
import TieControls from "./TieControls";
import ZipperControls from "./ZipperControls";

const actionClass = "flex min-h-9 w-full items-center justify-center gap-2 rounded-md border border-line px-3 py-2 text-xs font-medium transition enabled:hover:border-accent enabled:hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45";

/** Discoverable, working trims with the prerequisites next to each action. */
export default function TrimsPanel({ onViewMode, spec, selection }: {
  onViewMode: (mode: ViewMode) => void;
  spec: GarmentSpec;
  selection: TrimSelection;
}) {
  const { toolbox: t, menus } = useDictionary();
  const actions = useTrimActions(onViewMode);
  return (
    <section aria-label={t.title} className="space-y-5 p-3">
      <div><h2 className="flex items-center gap-2 text-base font-semibold"><Ribbon className="size-4 text-accent-strong" aria-hidden />{t.title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-2">{t.intro}</p></div>
      {actions.added && <div role="status" className="space-y-2 rounded-lg border border-ok/30 bg-ok/10 p-3 text-xs">
        <p className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />{t.added.replace("{name}", menus.commands[actions.added])}</p>
        <button type="button" onClick={actions.showGarment} className="font-semibold text-accent-strong underline underline-offset-2">{t.showGarment}</button>
        <p className="text-ink-2">{t.undoHint}</p>
      </div>}
      <BeltChoices states={actions.states} onAdd={actions.add} />
      <TieControls spec={spec} selection={selection} canAdd={Boolean(actions.states["sew.tie"]?.isEnabled)}
        onEdit={() => actions.pickTool("tool.edit")} onShowPattern={actions.showPattern} onAdd={() => actions.add("sew.tie")} />
      <section aria-label={t.details} className="space-y-3 border-t border-line pt-4">
        <h3 className="text-sm font-semibold">{t.details}</h3>
        <div><button type="button" className={actionClass} onClick={() => actions.pickTool("sew.button")}><CircleDot className="size-4" aria-hidden />{menus.commands["sew.button"]}</button>
          <p className="mt-1 text-xs leading-relaxed text-ink-2">{t.buttonsHint}</p></div>
        <div><button type="button" className={actionClass} onClick={() => actions.pickTool("sew.topstitch")}><Ellipsis className="size-4" aria-hidden />{menus.commands["sew.topstitch"]}</button>
          <p className="mt-1 text-xs leading-relaxed text-ink-2">{t.stitchesHint}</p></div>
        <ZipperControls spec={spec} selection={selection} actions={actions} />
      </section>
      <button type="button" onClick={actions.showPattern} className={actionClass}>{t.showPattern}</button>
    </section>
  );
}
