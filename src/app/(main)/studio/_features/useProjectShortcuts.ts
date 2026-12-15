"use client";

import { useEffect } from "react";

type ProjectCommands = { startNew: () => void; open: () => void; save: () => void; saveAs: () => void };

/** File shortcuts as in CLO: Ctrl/Cmd+S saves, +Shift saves as, Ctrl/Cmd+O opens, Ctrl/Cmd+Alt+N starts a new project. */
export function useProjectShortcuts(commands: ProjectCommands) {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      // event.code: with Alt held, a Mac types another letter for N.
      const key = event.code;
      const command = key === "KeyS" ? (event.shiftKey ? commands.saveAs : commands.save)
        : key === "KeyO" && !event.shiftKey ? commands.open
          : key === "KeyN" && event.altKey ? commands.startNew : null;
      if (!command) return;
      event.preventDefault();
      command();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [commands]);
}
