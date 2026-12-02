"use client";

import type { MenuSpec } from "@/types/workspace";
import MenuDropdown from "./MenuDropdown";

type MenuBarProps = { brand: React.ReactNode; menus: MenuSpec[]; label: string; center?: React.ReactNode; right?: React.ReactNode };

/** Top application bar: brand, text menus, a centre slot (mode switch) and a right slot (language, theme). */
export default function MenuBar({ brand, menus, label, center, right }: MenuBarProps) {
  return (
    <header className="grid h-10 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-line bg-app px-2">
      <div className="flex min-w-0 items-center gap-1">
        {brand}
        <nav className="flex items-center" aria-label={label}>
          {menus.map((menu) => (
            <MenuDropdown key={menu.label} menu={menu} />
          ))}
        </nav>
      </div>
      <div className="flex justify-center">{center}</div>
      <div className="flex items-center justify-end gap-2">{right}</div>
    </header>
  );
}
