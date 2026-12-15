import type { Dictionary } from "@/types/i18n";
import type { MenuSpec } from "@/types/workspace";
import type { CommandStates } from "./createCommandStore";
import { STUDIO_MENUS } from "./studioMenus";

/** The menus after File and Edit, each command greyed out unless a window has it available now. */
export function studioMenuSpecs(states: CommandStates, run: (id: keyof CommandStates) => void, text: Dictionary["menus"]): MenuSpec[] {
  return STUDIO_MENUS.map(({ key, entries }) => ({
    label: text.menus[key],
    items: entries.map(({ id, shortcut, separatorBefore }) => ({
      label: text.commands[id], shortcut, separatorBefore, disabled: !states[id]?.isEnabled, checked: states[id]?.isChecked,
      onSelect: () => run(id),
    })),
  }));
}
