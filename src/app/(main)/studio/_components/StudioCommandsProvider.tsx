"use client";

import { useState } from "react";
import { createCommandStore } from "../_features/createCommandStore";
import { StudioCommandsContext } from "../_features/StudioCommandsContext";
import { useMenuShortcuts } from "../_features/useMenuShortcuts";

/** Gives the studio's windows one command store, and presses the menus' single-key shortcuts through it. */
export default function StudioCommandsProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(createCommandStore);
  useMenuShortcuts(store);
  return <StudioCommandsContext.Provider value={store}>{children}</StudioCommandsContext.Provider>;
}
