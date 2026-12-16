import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { MenuItem, MenuSpec } from "@/types/workspace";
import type { ProjectFile } from "./projectFileSchema";

type FileCommands = {
  startNew: () => void; open: () => void; save: () => void; saveAs: () => void;
  recent: ProjectFile[]; openRecent: (project: ProjectFile) => void;
};

/**
 * CLO's File menu: new, open (then `opening`, such as Open photo), save, save as, then the recent projects, then the studio's
 * own links (`more`).
 */
export function fileMenu(commands: FileCommands, text: Dictionary["project"], more: MenuItem[], opening: MenuItem[] = []): MenuSpec {
  const recent = commands.recent.map((project, k): MenuItem => ({
    label: fillTemplate(text.recent, { name: project.name }), separatorBefore: k === 0, onSelect: () => commands.openRecent(project),
  }));
  return {
    label: text.file,
    items: [
      { label: text.new, shortcut: "Ctrl+Alt+N", onSelect: commands.startNew },
      { label: text.open, shortcut: "Ctrl+O", onSelect: commands.open },
      ...opening,
      { label: text.save, shortcut: "Ctrl+S", onSelect: commands.save },
      { label: text.saveAs, shortcut: "Ctrl+Shift+S", onSelect: commands.saveAs },
      ...recent,
      ...more.map((item, k) => ({ ...item, separatorBefore: k === 0 || item.separatorBefore })),
    ],
  };
}
