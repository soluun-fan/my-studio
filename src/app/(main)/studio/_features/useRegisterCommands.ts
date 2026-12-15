"use client";

import { useEffect } from "react";
import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import { useCommandStore } from "./useCommandStore";

/**
 * Puts a window's commands where the menu bar and shortcut keys reach them, kept up to date on every render and taken away
 * when the window goes.
 */
export function useRegisterCommands(commands: Partial<Record<StudioCommandId, StudioCommand>>) {
  const store = useCommandStore();
  useEffect(() => {
    for (const [id, command] of Object.entries(commands) as [StudioCommandId, StudioCommand][]) store.register(id, command);
  });
  const ids = Object.keys(commands).sort().join(" ");
  useEffect(() => () => {
    for (const id of ids.split(" ")) store.unregister(id as StudioCommandId);
  }, [store, ids]);
}
