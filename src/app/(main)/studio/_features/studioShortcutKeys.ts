import type { StudioCommandId } from "@/types/studioCommands";
import { STUDIO_MENUS } from "./studioMenus";

/** Each single-key shortcut in the menus as `event.key` gives it (lower case; " " for Space; "shift+f" for Shift+F), with its command. */
export function studioShortcutKeys(): Map<string, StudioCommandId> {
  const keys = new Map<string, StudioCommandId>();
  for (const { entries } of STUDIO_MENUS) {
    for (const { id, shortcut } of entries) {
      if (!shortcut) continue;
      keys.set(shortcut === "Space" ? " " : shortcut.toLowerCase(), id);
    }
  }
  return keys;
}
