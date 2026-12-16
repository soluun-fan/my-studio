import type { Dictionary } from "@/types/i18n";
import type { MenuItem, MenuSpec } from "@/types/workspace";
import type { CommandStates } from "./createCommandStore";
import { STUDIO_MENUS } from "./studioMenus";

/**
 * The menus after File and Edit, each command greyed out unless a window has it available now. Entries of one submenu (3D
 * Garment › Display) open to the side of a single item.
 */
export function studioMenuSpecs(states: CommandStates, run: (id: keyof CommandStates) => void, text: Dictionary["menus"]): MenuSpec[] {
  return STUDIO_MENUS.map(({ key, entries }) => ({
    label: text.menus[key],
    items: entries.reduce<MenuItem[]>((items, { id, shortcut, separatorBefore, submenu }) => {
      const item: MenuItem = {
        label: text.commands[id], shortcut, disabled: !states[id]?.isEnabled, checked: states[id]?.isChecked, onSelect: () => run(id),
      };
      if (!submenu) return [...items, { ...item, separatorBefore }];
      const label = text.submenus[submenu], last = items.at(-1);
      if (last?.label === label && last.submenu) { last.submenu.push(item); return items; }
      return [...items, { label, separatorBefore, submenu: [item] }];
    }, []),
  }));
}
