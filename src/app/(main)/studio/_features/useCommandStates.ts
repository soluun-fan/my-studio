"use client";

import { useSyncExternalStore } from "react";
import type { CommandStates } from "./createCommandStore";
import { useCommandStore } from "./useCommandStore";

const NONE: CommandStates = {};

/** Every registered command's state (available, on), for the menus; redraws only when one changes. */
export function useCommandStates(): CommandStates {
  const store = useCommandStore();
  return useSyncExternalStore(store.subscribe, store.states, () => NONE);
}
