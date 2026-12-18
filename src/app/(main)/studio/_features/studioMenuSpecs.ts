import type { Dictionary } from "@/types/i18n";
import type { StudioMenuKey } from "@/types/studioCommands";
import type { MenuItem, MenuSpec } from "@/types/workspace";
import type { CommandStates } from "./createCommandStore";
import { shownStudioMenus } from "./shownStudioMenus";

/** Menus kept out of the bar (owner, 2026-12-18): the 3D window's toolbar offers their commands, and their shortcuts still work. */
const OFF_THE_BAR: ReadonlySet<StudioMenuKey> = new Set<StudioMenuKey>(["garment3d"]);

/**
 * The menus after File, without the commands still to be built; each greyed out
 * unless a window has it available now. Entries of one submenu (3D
 * Garment › Display) open to the side of a single item. `leading` puts a window's own items (View's layout) first in a menu.
 */
export function studioMenuSpecs(
  states: CommandStates, run: (id: keyof CommandStates) => void, text: Dictionary["menus"], leading: Partial<Record<StudioMenuKey, MenuItem[]>> = {},
): MenuSpec[] {
  return shownStudioMenus().filter(({ key }) => !OFF_THE_BAR.has(key)).map(({ key, entries }) => ({
    label: text.menus[key],
    items: entries.reduce<MenuItem[]>((items, { id, shortcut, separatorBefore, submenu }, k) => {
      const ruled = separatorBefore || (k === 0 && items.length > 0);
      const item: MenuItem = {
        label: text.commands[id], shortcut, disabled: !states[id]?.isEnabled, checked: states[id]?.isChecked, onSelect: () => run(id),
      };
      if (!submenu) return [...items, { ...item, separatorBefore: ruled }];
      const label = text.submenus[submenu], last = items.at(-1);
      if (last?.label === label && last.submenu) { last.submenu.push(item); return items; }
      return [...items, { label, separatorBefore: ruled, submenu: [item] }];
    }, [...(leading[key] ?? [])]),
  }));
}
