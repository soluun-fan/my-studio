"use client";

import { useContext } from "react";
import { StudioCommandsContext } from "./StudioCommandsContext";

/** The studio's command store; the studio is always wrapped in its provider. */
export function useCommandStore() {
  const store = useContext(StudioCommandsContext);
  if (!store) throw new Error("useCommandStore outside StudioCommandsProvider");
  return store;
}
