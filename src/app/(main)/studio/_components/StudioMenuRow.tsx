import { Ribbon } from "lucide-react";
import MenuDropdown from "@/components/workspace/MenuDropdown";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { MenuSpec } from "@/types/workspace";

/** Give the pro menus their own row, keeping the project controls and trims reachable. */
export default function StudioMenuRow({ menus, onTrims }: { menus: MenuSpec[]; onTrims: () => void }) {
  const t = useDictionary();
  return (
    <div className="relative z-40 flex shrink-0 flex-wrap items-center gap-1 border-b border-line bg-surface px-2 py-1">
      <button type="button" onClick={onTrims} className="mr-1 flex h-8 shrink-0 items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-3 text-xs font-semibold text-ink hover:bg-accent/20">
        <Ribbon className="size-4 text-accent-strong" aria-hidden />{t.toolbox.title}
      </button>
      <nav aria-label={t.studio.a11y.menu} className="flex min-w-0 flex-wrap items-center gap-0.5">
        {menus.map((menu) => <MenuDropdown key={menu.label} menu={menu} />)}
      </nav>
    </div>
  );
}
