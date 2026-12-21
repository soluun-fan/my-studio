"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { CommandStates } from "../_features/createCommandStore";
import { shownStudioMenus } from "../_features/shownStudioMenus";

/** File and Edit shortcuts, which are not in the catalogue (their menus are built with the project and the history). */
const FILE_AND_EDIT = [
  ["new", "Ctrl+Alt+N"], ["open", "Ctrl+O"], ["save", "Ctrl+S"], ["saveAs", "Ctrl+Shift+S"],
] as const;

type ShortcutSheetProps = { states: CommandStates; onClose: () => void };

/** Every keyboard shortcut, menu by menu (Help ▸ Keyboard shortcuts, or ?); commands still to come are greyed. */
export default function ShortcutSheet({ states, onClose }: ShortcutSheetProps) {
  const t = useDictionary();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const row = (label: string, shortcut: string, isOn = true) => (
    <li key={label} className={`flex items-center justify-between gap-4 py-1 ${isOn ? "text-ink" : "text-ink-3"}`}>
      <span>{label}{!isOn && <span className="ml-2 text-[11px]">({t.menus.soon})</span>}</span>
      <kbd className="rounded border border-line bg-surface-2 px-1.5 font-sans text-[11px] text-ink-2">{shortcut}</kbd>
    </li>
  );
  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="shortcut-sheet-title"
      className="m-auto max-h-[80vh] w-[min(720px,92vw)] overflow-y-auto rounded-lg border border-line bg-surface p-5 text-[13px] text-ink backdrop:bg-black/50">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="shortcut-sheet-title" className="text-[15px] font-semibold">{t.menus.sheetTitle}</h2>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t.menus.close} className="rounded p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mb-4 text-[12px] text-ink-3">{t.menus.sheetHint}</p>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <section>
          <h3 className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{t.menus.fileAndEdit}</h3>
          <ul>
            {FILE_AND_EDIT.map(([key, shortcut]) => row(t.project[key], shortcut))}
            {row(t.history.undo, "Ctrl+Z")}
            {row(t.history.redo, "Ctrl+Shift+Z / Ctrl+Y")}
          </ul>
        </section>
        {shownStudioMenus().map(({ key, entries }) => {
          const keyed = entries.filter((entry) => entry.shortcut);
          if (keyed.length === 0) return null;
          return (
            <section key={key}>
              <h3 className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{t.menus.menus[key]}</h3>
              <ul>{keyed.map(({ id, shortcut = "" }) => row(t.menus.commands[id], shortcut, Boolean(states[id])))}</ul>
            </section>
          );
        })}
      </div>
    </dialog>
  );
}
