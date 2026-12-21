"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import type { MenuSpec } from "@/types/workspace";
import MenuSubmenu from "./MenuSubmenu";

/** One menu of the menu bar: opens on click, closes on outside click, Escape or after choosing an item. */
export default function MenuDropdown({ menu }: { menu: MenuSpec }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const close = () => setIsOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen((open) => !open);
        }}
        className={`h-7 whitespace-nowrap rounded px-1.5 text-[12px] 2xl:px-2 2xl:text-[12.5px] ${isOpen ? "bg-surface-3 text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}
      >
        {menu.label}
      </button>
      {isOpen && (
        <ul role="menu" className="absolute top-full left-0 z-50 mt-1 max-h-[calc(100dvh-3.5rem)] min-w-56 overflow-y-auto rounded-md border border-line-strong bg-surface py-1 shadow-2xl shadow-black/40">
          {menu.items.map((item) => item.submenu ? <MenuSubmenu key={item.label} item={{ ...item, submenu: item.submenu }} onChoose={() => setIsOpen(false)} /> : (
            <li key={item.label} role="none" className={item.separatorBefore ? "mt-1 border-t border-line pt-1" : ""}>
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  item.onSelect?.();
                  setIsOpen(false);
                }}
                className="flex h-7 w-full items-center gap-2 px-2.5 text-left text-[12.5px] text-ink enabled:hover:bg-accent enabled:hover:text-accent-ink disabled:text-ink-3"
              >
                <span className="flex w-4 justify-center">{item.checked && <Check className="size-3.5" aria-hidden />}</span>
                <span className="flex-1 whitespace-nowrap">{item.label}</span>
                {item.shortcut && <kbd className="ml-3 font-sans text-[11px] text-ink-3">{item.shortcut}</kbd>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
