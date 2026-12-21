"use client";

import { useEffect } from "react";
import type { StudioCommandId } from "@/types/studioCommands";
import type { CommandStore } from "./createCommandStore";
import { studioShortcutKeys } from "./studioShortcutKeys";

/** Keys typed into a field are text, not tool shortcuts. */
const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

/**
 * The menus' single-key shortcuts, as in CLO (Space simulates, Q moves, W pins, A selects, Z edits): a key runs its command when
 * that command is available. Off while typing or with Ctrl, Cmd or Alt held, so the browser's own shortcuts still work.
 */
export function useMenuShortcuts(store: CommandStore) {
  useEffect(() => {
    const keys: Map<string, StudioCommandId> = studioShortcutKeys();
    const press = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      // Shift+F runs its own command where there is one; otherwise Shift does not change a key.
      const key = event.key.toLowerCase(), id = (event.shiftKey ? keys.get(`shift+${key}`) : undefined) ?? keys.get(key);
      if (id && store.run(id)) event.preventDefault();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [store]);
}
