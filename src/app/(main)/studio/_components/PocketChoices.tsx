"use client";

import { useDictionary } from "@/lib/i18n/useDictionary";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";

/** Pockets (D-64): side-seam pockets on a skirt, on or off; elsewhere a note saying where pockets are. */
export default function PocketChoices() {
  const { toolbox: t, menus } = useDictionary();
  const store = useCommandStore(), state = useCommandStates()["sew.sidePockets"];
  const isOn = Boolean(state?.isChecked), canUse = Boolean(state?.isEnabled);
  return (
    <section aria-label={t.pockets} className="space-y-2">
      <h3 className="text-sm font-semibold">{t.pockets}</h3>
      <label className={`flex items-center justify-between gap-3 rounded-lg border border-line p-3 text-xs ${canUse ? "" : "opacity-45"}`}>
        <span className="font-medium">{menus.commands["sew.sidePockets"]}</span>
        <input type="checkbox" role="switch" checked={isOn} disabled={!canUse} onChange={() => store.run("sew.sidePockets")} className="size-4 accent-[var(--accent)]" />
      </label>
      <p className="text-xs leading-relaxed text-ink-2">{canUse ? t.sidePocketsHint : t.pocketsSkirtOnly}</p>
    </section>
  );
}
