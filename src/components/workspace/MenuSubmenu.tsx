"use client";

import { Check, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { MenuItem } from "@/types/workspace";

type MenuSubmenuProps = { item: MenuItem & { submenu: MenuItem[] }; onChoose: () => void };

/** An item of a menu that opens more items to its side, on hover or click (as CLO's 3D Garment › Display). */
export default function MenuSubmenu({ item, onChoose }: MenuSubmenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <li role="none" className={`relative ${item.separatorBefore ? "mt-1 border-t border-line pt-1" : ""}`} onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen((open) => !open);
        }}
        className={`flex h-7 w-full items-center gap-2 px-2.5 text-left text-[12.5px] text-ink hover:bg-surface-3 ${isOpen ? "bg-surface-3" : ""}`}
      >
        <span className="w-4" />
        <span className="flex-1 whitespace-nowrap">{item.label}</span>
        <ChevronRight className="size-3.5 text-ink-3" aria-hidden />
      </button>
      {isOpen && (
        <ul role="menu" aria-label={item.label} className="absolute top-0 left-full z-50 -mt-1 min-w-52 rounded-md border border-line-strong bg-surface py-1 shadow-2xl shadow-black/40">
          {item.submenu.map((entry) => (
            <li key={entry.label} role="none">
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={Boolean(entry.checked)}
                disabled={entry.disabled}
                onClick={() => {
                  entry.onSelect?.();
                  onChoose();
                }}
                className="flex h-7 w-full items-center gap-2 px-2.5 text-left text-[12.5px] text-ink enabled:hover:bg-accent enabled:hover:text-accent-ink disabled:text-ink-3"
              >
                <span className="flex w-4 justify-center">{entry.checked && <Check className="size-3.5" aria-hidden />}</span>
                <span className="flex-1 whitespace-nowrap">{entry.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
