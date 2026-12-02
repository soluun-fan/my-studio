"use client";

import { useEffect } from "react";

export type ShortcutActions = {
  toggleLayerAt: (index: number) => void;
  fit: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  actualSize: () => void;
  clearSelection: () => void;
  setTool: (tool: "select" | "pan") => void;
  toggleTheme: () => void;
};

/** Workspace keys: 1–7 layers, F fit, +/− zoom, 0 = 100 %, Esc clears, V select, H pan, T theme. */
export function useWorkspaceShortcuts(actions: ShortcutActions) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.metaKey || event.ctrlKey || event.altKey || target.closest("input, textarea, select")) return;
      const key = event.key.toLowerCase();
      if (/^[1-7]$/.test(key)) return actions.toggleLayerAt(Number(key) - 1);
      const map: Record<string, () => void> = {
        f: actions.fit,
        "+": actions.zoomIn,
        "=": actions.zoomIn,
        "-": actions.zoomOut,
        "0": actions.actualSize,
        escape: actions.clearSelection,
        v: () => actions.setTool("select"),
        h: () => actions.setTool("pan"),
        t: actions.toggleTheme,
      };
      map[key]?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actions]);
}
