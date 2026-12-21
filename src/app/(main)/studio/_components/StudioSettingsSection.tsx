"use client";

import PanelSection from "@/components/workspace/PanelSection";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { StudioCommandId } from "@/types/studioCommands";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";

const SETTINGS: StudioCommandId[] = ["settings.units", "settings.grid", "settings.snap", "settings.free"];

/** What the Settings menu held, at the foot of the right column (owner, 2026-12-18): inches, the grid, snapping, free mode. */
export default function StudioSettingsSection() {
  const menus = useDictionary().menus;
  const states = useCommandStates(), store = useCommandStore();
  return (
    <PanelSection title={menus.menus.settings} defaultOpen={false}>
      <ul className="flex flex-col gap-1.5">
        {SETTINGS.map((id) => (
          <li key={id}>
            <label className="flex items-center gap-2 text-[12px] text-ink">
              <input type="checkbox" className="accent-[var(--accent)]" checked={Boolean(states[id]?.isChecked)} disabled={!states[id]?.isEnabled} onChange={() => store.run(id)} />
              {menus.commands[id]}
            </label>
          </li>
        ))}
      </ul>
    </PanelSection>
  );
}
