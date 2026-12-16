import { LibraryBig, PersonStanding, Ruler, Scissors, Shirt, Sparkles } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

export type SidebarTab = "library" | "describe" | "customize" | "measure" | "avatar" | "sewing";

const TABS = [
  { id: "library", icon: LibraryBig },
  { id: "customize", icon: Shirt },
  { id: "measure", icon: Ruler },
  { id: "avatar", icon: PersonStanding },
  { id: "describe", icon: Sparkles },
  { id: "sewing", icon: Scissors },
] as const;

type SidebarTabsProps = { active: SidebarTab; onSelect: (tab: SidebarTab) => void };

export default function SidebarTabs({ active, onSelect }: SidebarTabsProps) {
  const dictionary = useDictionary(), { tabs: t, a11y } = dictionary.studio;

  return (
    <nav role="tablist" aria-label={a11y.tabs} className="grid shrink-0 grid-cols-6 border-b border-line max-md:sticky max-md:top-[calc(env(safe-area-inset-top)+var(--stage-h))] max-md:z-20 max-md:auto-cols-[minmax(3.5rem,1fr)] max-md:grid-flow-col max-md:grid-cols-none max-md:overflow-x-auto max-md:bg-surface">
      {TABS.map(({ id, icon: Icon }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(id)}
            className={`flex h-11 flex-col items-center justify-center gap-0.5 border-b-2 text-[11px] font-medium transition max-md:px-1 max-md:text-xs ${
              isActive ? "border-accent text-ink" : "border-transparent text-ink-3 hover:text-ink-2"
            }`}
          >
            <Icon className="size-3.5" aria-hidden />
            {id === "library" ? dictionary.library.title : t[id]}
          </button>
        );
      })}
    </nav>
  );
}
