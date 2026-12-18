"use client";

import type { MenuSpec } from "@/types/workspace";
import MenuDropdown from "./MenuDropdown";

type MenuBarProps = {
  brand: React.ReactNode;
  menus: MenuSpec[];
  label: string;
  center?: React.ReactNode;
  right?: React.ReactNode;
};

/** Top application bar: brand, text menus (from md up; narrow screens use the buttons in the bar instead), a centre slot (mode switch) and a right slot (language, theme). */
export default function MenuBar({
  brand,
  menus,
  label,
  center,
  right,
}: MenuBarProps) {
  return (
    <header className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-line bg-app px-2 md:gap-3">
      <div className="flex min-w-0 items-center gap-1 md:shrink-0">
        {brand}
        {menus.length > 0 && <nav className="hidden items-center md:flex" aria-label={label}>
          {menus.map((menu) => (
            <MenuDropdown key={menu.label} menu={menu} />
          ))}
        </nav>}
      </div>
      <div className="flex shrink-0 justify-center">{center}</div>
      <div className="flex items-center justify-end gap-2 md:flex-1">{right}</div>
    </header>
  );
}
