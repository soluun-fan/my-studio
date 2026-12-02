import { Ruler, Scissors, Shirt, Sparkles } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

export type SidebarTab = "describe" | "customize" | "measure" | "sewing";

const TABS = [
  { id: "customize", icon: Shirt },
  { id: "measure", icon: Ruler },
  { id: "describe", icon: Sparkles },
  { id: "sewing", icon: Scissors },
] as const;

type SidebarTabsProps = { active: SidebarTab; onSelect: (tab: SidebarTab) => void };

export default function SidebarTabs({ active, onSelect }: SidebarTabsProps) {
  const { tabs: t, a11y } = useDictionary().studio;

  return (
    <nav role="tablist" aria-label={a11y.tabs} className="grid shrink-0 grid-cols-4 border-b border-line">
      {TABS.map(({ id, icon: Icon }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(id)}
            className={`flex h-8 items-center justify-center gap-1.5 border-b-2 text-[12px] font-medium transition ${
              isActive ? "border-accent text-ink" : "border-transparent text-ink-3 hover:text-ink-2"
            }`}
          >
            <Icon className="size-3.5" aria-hidden />
            {t[id]}
          </button>
        );
      })}
    </nav>
  );
}
