import { useState } from "react";
import type { ReactNode } from "react";

/** One tab of the Object Browser: its label, and what it lists (null while the phase that fills it is not built: greyed). */
export type BrowserTab = { id: string; label: string; content: ReactNode | null; disabledHint?: string };

/** The Object Browser's tabs, as CLO's (garments, fabrics, pieces, colourways, trims, sewing): one list shown at a time. */
export default function ObjectBrowserTabs({ tabs, label }: { tabs: BrowserTab[]; label: string }) {
  const [chosen, setChosen] = useState(tabs[0].id);
  const shown = tabs.find((tab) => tab.id === chosen && tab.content !== null) ?? tabs[0];
  return (
    <div className="border-b border-line">
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-0.5 px-2 pt-2">
        {tabs.map((tab) => (
          <button key={tab.id} type="button" role="tab" aria-selected={tab.id === shown.id} disabled={tab.content === null} title={tab.content === null ? tab.disabledHint : undefined}
            onClick={() => setChosen(tab.id)}
            className={`rounded-t px-2 py-1 text-[11.5px] font-medium disabled:cursor-not-allowed disabled:opacity-40 ${tab.id === shown.id ? "bg-surface-3 text-ink" : "text-ink-2 hover:text-ink"}`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="border-t border-line">{shown.content}</div>
    </div>
  );
}
