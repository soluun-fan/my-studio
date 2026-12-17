"use client";

import { Check, ChevronRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { MenuItem } from "@/types/workspace";

type MenuSubmenuProps = { item: MenuItem & { submenu: MenuItem[] }; onChoose: () => void };

/** Height (px) of one submenu row and of the list's padding and border, to keep it inside the window before it is drawn. */
const ROW = 28, FRAME = 10, MARGIN = 4, WIDTH = 216;

/**
 * Where the submenu opens: fixed beside its row (so a menu that scrolls does not clip it), moved up to stay above the
 * window's bottom, and to the row's left when the window has no room on its right.
 */
function placeBeside(row: Element, rows: number): CSSProperties {
  const box = row.getBoundingClientRect();
  const top = Math.max(MARGIN, Math.min(box.top - MARGIN, window.innerHeight - rows * ROW - FRAME - MARGIN));
  return box.right + WIDTH > window.innerWidth ? { top, right: window.innerWidth - box.left } : { top, left: box.right };
}

/** An item of a menu that opens more items to its side, on hover or click (as CLO's 3D Garment › Display). */
export default function MenuSubmenu({ item, onChoose }: MenuSubmenuProps) {
  const [place, setPlace] = useState<CSSProperties | null>(null);
  const isOpen = place !== null;
  const open = (row: Element) => setPlace(placeBeside(row, item.submenu.length));
  return (
    <li role="none" className={item.separatorBefore ? "mt-1 border-t border-line pt-1" : ""} onMouseEnter={(event) => open(event.currentTarget)} onMouseLeave={() => setPlace(null)}>
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation();
          if (isOpen) setPlace(null);
          else open(event.currentTarget);
        }}
        className={`flex h-7 w-full items-center gap-2 px-2.5 text-left text-[12.5px] text-ink hover:bg-surface-3 ${isOpen ? "bg-surface-3" : ""}`}
      >
        <span className="w-4" />
        <span className="flex-1 whitespace-nowrap">{item.label}</span>
        <ChevronRight className="size-3.5 text-ink-3" aria-hidden />
      </button>
      {isOpen && (
        <ul role="menu" aria-label={item.label} style={place} className="fixed z-50 min-w-52 rounded-md border border-line-strong bg-surface py-1 shadow-2xl shadow-black/40">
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
