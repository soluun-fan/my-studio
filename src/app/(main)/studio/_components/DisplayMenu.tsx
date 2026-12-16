"use client";

import { Check, ChevronDown, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { STUDIO_MENUS } from "../_features/studioMenus";
import { useCommandStates } from "../_features/useCommandStates";
import { useCommandStore } from "../_features/useCommandStore";

/** The entries of 3D Garment › Display, in the menu's order. */
const DISPLAY = STUDIO_MENUS.flatMap(({ entries }) => entries.filter(({ submenu }) => submenu === "display").map(({ id }) => id));

/** The 3D toolbar's eye: the same toggles as 3D Garment › Display (outlines, seams, mesh, avatar, X-ray), a click away. */
export default function DisplayMenu() {
  const text = useDictionary().menus;
  const states = useCommandStates();
  const store = useCommandStore();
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
  const label = text.submenus.display;
  return (
    <div className="relative">
      <button type="button" aria-label={label} title={label} aria-haspopup="menu" aria-expanded={isOpen}
        onClick={(event) => { event.stopPropagation(); setIsOpen((open) => !open); }}
        className={`flex h-8 items-center gap-0.5 rounded px-1.5 transition ${isOpen ? "bg-surface-3 text-ink" : "text-ink-2 hover:bg-surface-3 hover:text-ink"}`}>
        <Eye className="size-4" aria-hidden />
        <ChevronDown className="size-3" aria-hidden />
      </button>
      {isOpen && (
        <ul role="menu" aria-label={label} onClick={(event) => event.stopPropagation()}
          className="absolute top-full left-0 z-50 mt-1 min-w-56 rounded-md border border-line-strong bg-surface py-1 shadow-2xl shadow-black/40">
          {DISPLAY.map((id) => (
            <li key={id} role="none">
              <button type="button" role="menuitemcheckbox" aria-checked={Boolean(states[id]?.isChecked)} disabled={!states[id]?.isEnabled} onClick={() => store.run(id)}
                className="flex h-7 w-full items-center gap-2 px-2.5 text-left text-[12.5px] text-ink enabled:hover:bg-accent enabled:hover:text-accent-ink disabled:text-ink-3">
                <span className="flex w-4 justify-center">{states[id]?.isChecked && <Check className="size-3.5" aria-hidden />}</span>
                <span className="flex-1 whitespace-nowrap">{text.commands[id]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
