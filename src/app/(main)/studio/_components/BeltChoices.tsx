import { Plus } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { BELT_TYPES } from "@/lib/trims/beltTypes";
import type { StudioCommandId } from "@/types/studioCommands";
import type { CommandStates } from "../_features/createCommandStore";

const TYPES = ["leather", "suede", "webbing", "elastic"] as const;

/** Each card adds a real belt with that material's existing cloth settings. */
export default function BeltChoices({ states, onAdd }: { states: CommandStates; onAdd: (id: StudioCommandId) => void }) {
  const t = useDictionary().toolbox;
  return (
    <section aria-label={t.belts}>
      <h3 className="text-sm font-semibold">{t.belts}</h3>
      <p className="mt-1 mb-3 text-xs leading-relaxed text-ink-2">{t.beltsHint}</p>
      <div className="grid grid-cols-2 gap-2">
        {TYPES.map((kind) => {
          const id = `belt.${kind}` as const, enabled = Boolean(states[id]?.isEnabled);
          const label = t.addBelt.replace("{name}", t.beltKinds[kind]);
          return (
            <button key={kind} type="button" aria-label={label} disabled={!enabled} onClick={() => onAdd(id)}
              title={enabled ? label : t.capacity}
              className="group flex min-h-28 flex-col rounded-lg border border-line bg-surface-2 p-3 text-left transition enabled:hover:border-accent enabled:hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-45">
              <svg viewBox="0 0 120 44" className="mb-2 h-10 w-full" aria-hidden>
                <ellipse cx="60" cy="17" rx="49" ry="12" fill="none" stroke={BELT_TYPES[kind].hex} strokeWidth="9" />
                <path d="M11 17v10c0 16 98 16 98 0V17c0 16-98 16-98 0Z" fill={BELT_TYPES[kind].hex} stroke="currentColor" strokeOpacity=".25" />
                <path d="M16 26c12 12 76 12 88 0" fill="none" stroke="currentColor" strokeOpacity=".45" strokeDasharray={kind === "webbing" || kind === "elastic" ? "2 3" : "0"} />
              </svg>
              <span className="flex w-full items-center justify-between gap-1 text-xs font-semibold">{t.beltKinds[kind]}<Plus className="size-3.5 text-accent-strong" aria-hidden /></span>
              <span className="mt-1 text-[10.5px] leading-relaxed text-ink-2">{t.beltHints[kind]}</span>
            </button>
          );
        })}
      </div>
      {TYPES.every((kind) => !states[`belt.${kind}`]?.isEnabled) && <p className="mt-2 text-xs text-ink-2">{t.capacity}</p>}
    </section>
  );
}
