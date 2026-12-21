import { LibraryBig, PersonStanding, Ruler, Ribbon, Scissors, Shirt } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";

export type SidebarTab = "library" | "customize" | "measure" | "avatar" | "sewing" | "trims";

const TABS = [
  { id: "library", icon: LibraryBig },
  { id: "customize", icon: Shirt },
  { id: "measure", icon: Ruler },
  { id: "avatar", icon: PersonStanding },
  { id: "trims", icon: Ribbon },
  { id: "sewing", icon: Scissors },
] as const;

type SidebarTabsProps = { active: SidebarTab; isOpen: boolean; onSelect: (tab: SidebarTab) => void };

/**
 * The studio's left tools: a row of tabs on phones and tablets, a thin icon rail on desktops (the name in a tooltip). On the
 * rail, the open tab's icon is marked; clicking it again folds its panel away and the windows take the room.
 */
export default function SidebarTabs({ active, isOpen, onSelect }: SidebarTabsProps) {
  const dictionary = useDictionary(), { tabs: t, a11y } = dictionary.studio;

  return (
    <nav
      role="tablist"
      aria-label={a11y.tabs}
      className="grid shrink-0 grid-cols-6 border-b border-line max-md:sticky max-md:top-[calc(env(safe-area-inset-top)+var(--stage-h))] max-md:z-20 max-md:auto-cols-[minmax(3.5rem,1fr)] max-md:grid-flow-col max-md:grid-cols-none max-md:overflow-x-auto max-md:bg-surface lg:flex lg:w-20 lg:flex-col lg:gap-1 lg:border-b-0 lg:py-2"
    >
      {TABS.map(({ id, icon: Icon }) => {
        const isActive = id === active, isShown = isActive && isOpen;
        const label = id === "trims" ? dictionary.toolbox.title : id === "library" ? dictionary.library.title : t[id];
        return (
          <button
            key={id}
            type="button"
            role="tab"
            title={label}
            aria-selected={isActive}
            onClick={() => onSelect(id)}
            className={`flex h-11 flex-col items-center justify-center gap-0.5 border-b-2 text-[11px] font-medium transition max-md:px-1 max-md:text-xs lg:mx-1.5 lg:min-h-14 lg:h-auto lg:py-2 lg:rounded-md lg:border-b-0 ${
              isActive ? "border-accent text-ink" : "border-transparent text-ink-3 hover:text-ink-2"
            } ${isShown ? "lg:bg-surface-3 lg:text-ink" : "lg:text-ink-3 lg:hover:bg-surface-2"}`}
          >
            <Icon className="size-3.5 lg:size-[18px]" strokeWidth={1.75} aria-hidden />
            <span className="max-w-full text-center text-[10px] leading-tight">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
