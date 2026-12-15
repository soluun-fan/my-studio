"use client";

import { createContext } from "react";
import type { CommandStore } from "./createCommandStore";

/** The studio's command store, shared by the windows that register commands and the menu bar that runs them. */
export const StudioCommandsContext = createContext<CommandStore | null>(null);
