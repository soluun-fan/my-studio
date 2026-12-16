"use client";

import { useSyncExternalStore } from "react";
import { tackTool, type TackToolState } from "./tackTool";

const OFF: TackToolState = { isOn: false, start: null };

/** The Tack tool's state (on, and the tack's start once picked), kept up to date. */
export function useTackTool(): TackToolState {
  return useSyncExternalStore(tackTool.subscribe, tackTool.snapshot, () => OFF);
}
